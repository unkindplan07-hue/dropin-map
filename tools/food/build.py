"""식품 영양 자료 만들기: 공공데이터포털(식품의약품안전처) 원본 → food/*.txt
쓰는 법: python3 -I tools/food/build.py <가공식품.csv> <음식·원재료 json 폴더> <내보낼 폴더>
원본: 전국통합식품영양성분정보 표준데이터 15100066(가공식품) 15100070(음식) 15100065(원재료성식품). 이용허락범위 제한 없음.
값은 모두 원본의 100g(100mL)당 값이고, 여기서 새로 만든 숫자는 없음. 앞뒤가 안 맞는 값은 고치지 않고 뺌."""
import csv,json,glob,re,sys,os,collections,gzip
CSVF,JD,OUT=sys.argv[1:4]
def num(v):
  v=(v or '').replace(',','').strip()
  try:return float(v)
  except ValueError:return None
def one(v):
  m=re.fullmatch(r'\s*([\d,.]+)\s*(g|ml|mL|ML)(?:\((?:g|ml)\))?\s*',v or '')
  if not m:return None,None
  return num(m[1]),('ml' if m[2].lower()=='ml' else 'g')
def maker(s):
  s=(s or '').strip()
  if s in('','해당없음'):return ''
  s=re.sub(r'\(\s*(주|유|재|합|사)\s*\)|㈜|주식회사|유한회사|농업회사법인|농업회사 법인|영농조합법인|어업회사법인|유한책임회사|농업회사|Co\.?,? ?Ltd\.?|CO\.?,? ?LTD\.?|,? ?INC\.?$|,? ?LLC\.?$',' ',s)
  s=re.sub(r'(\s+[가-힣]{1,6}\s*제?\s*\d*\s*공장|\s*제?\s*\d*\s*공장|\s+[가-힣]{1,6}점)\s*$','',s)
  s=re.sub(r'\((에프앤비|HY|hy)\)','',s).replace('에프앤비','F&B').replace('비지에프','BGF').replace('씨제이','CJ').replace('지에스','GS')
  s=re.sub(r'\s*(진천)?\s*BLOSSOM\s*CAMPUS|\s+제\s*\d+[가-힣]*$','',s)
  s=re.sub(r'\s*제\s*\d+호?\s*$|(?<=푸드)제주$','',s.split('/')[0])
  s=re.sub(r'\s+',' ',s).strip(' ,.·-')
  return s[:24]
FIX={'롯데제과':'롯데웰푸드','롯데푸드':'롯데웰푸드','에스피씨삼립':'삼립','SPC삼립':'삼립','매머드 익스프레스':'매머드익스프레스','비비큐':'BBQ','제너시스 BBQ':'BBQ','던킨도너츠':'던킨','반올림피자샵':'반올림피자','요거트아이스크림의 정석':'요거트아이스크림의정석','롯데부산CK':'롯데웰푸드','오뚜기냉동식품':'오뚜기','삼양식품원주':'삼양식품','롯데칠성음료강릉':'롯데칠성음료'}
TOP='농심 오뚜기 삼양식품 팔도 오리온 롯데 해태 크라운제과 크라운해태 빙그레 매일유업 서울우유 남양유업 동원 CJ 풀무원 대상 동서식품 코카콜라 삼립 에스피씨 SPC 웅진식품 광동제약 하림 동아오츠카 BGF GS리테일 이마트 노브랜드 컬리 씨피엘비 한국야쿠르트 에치와이 hy 마니커 목우촌 사조 청정원 일화 허쉬 HERSHEY 네슬레 NESTLE 마즈 MARS 페레로 FERRERO 켈로그 KELLOGG PRINGLES 몬델리즈 MONDELEZ 이그니스 일동후디스 푸드나무 허닭 아임닭 바르닭 신세계푸드 피코크 아워홈 샘표 정식품 연세 부산우유 덴마크 덴마아크 파스퇴르 하이트진로 오비맥주 서울장수 무학 대선주조 지평 국순당 해태아이스 나뚜루 하겐다즈 HAAGEN 배스킨 비알코리아 파리크라상 CJ푸드빌 스타벅스 이디야 투썸 해태htb 해태에이치티비 삼다수 제주특별자치도개발공사 한국인삼공사 서울에프앤비 상하 푸르밀 건국 프레시지 잇츠온 프레시코드 포켓샐러드 피그인더가든 면사랑 백설 해표 종근당 대웅 셀트리온 랩노쉬 단백질 닥터유 옵티멈 OPTIMUM MYPROTEIN 마이프로틴 THE HUT 삼진어묵 고래사 한성기업 진주햄 비비고 쟈뎅 JARDIN 티젠 맥심 카누 오설록 남양 일양 명가 롯데웰푸드 칠성'.split()
TREP=re.compile('닭가슴살|프로틴|단백질')
BADOK=re.compile('무설탕|제로|저당|로우|자일리톨|슈가|슈거|알룰로스|곤약|식이섬유|에리스리톨|대체당|키토|무가당|캔디|zero|sugar',re.I)
skip=collections.Counter();rows=[]
def ok(r):
  e,p,f,c=r['e'],r['p'],r['f'],r['c']
  if e is None or p is None:return '값 없음'
  if e>930 or e<0:return '열량 너무 큼'
  if sum(x or 0 for x in(p,f,c))>105:return '합이 100g 넘음'
  if r['k']=='R':return ''
  a=4*(p or 0)+4*(c or 0)+9*(f or 0)
  if a-e>max(60,.35*a) and not(BADOK.search(r['n']) or r['cat'] in('당류',) or '사탕' in r['rep'] or '껌' in r['rep']):return '열량과 안 맞음'
  if e-a>max(60,.35*e) and f is not None and c is not None and r['cat']!='주류':return '열량과 안 맞음'
  if r['cat']=='주류' and p>5:return '열량과 안 맞음'
  return ''
def add(**r):
  w=ok(r)
  if w:skip[w]+=1;return
  r['n']=re.sub(r'\s+',' ',r['n'].replace('\t',' ').replace('？','')).strip(' _,')[:44]
  if not r['n']:return
  r['key']=re.sub(r'[\s_·,.\-]','',r['n']).lower();rows.append(r)
csv.field_size_limit(10**7)
for r in csv.DictReader(open(CSVF,encoding='utf-8-sig',newline='')):
  b='ml' if 'ml' in r['영양성분함량기준량'].lower() else 'g'
  m=maker(r['유통업체명']) or maker(r['제조사명']);m=FIX.get(m,m)
  sz,su=one(r['식품중량']);sv,vu=one(r['1회 섭취참고량'])
  al=r['식품대분류명']=='주류'
  add(k='P',n=r['식품명'],cat=r['식품대분류명'],rep=r['대표식품명'],mk=m,b=b,e=num(r['에너지(kcal)']),p=num(r['단백질(g)']),f=num(r['지방(g)']),c=num(r['탄수화물(g)']),sz=sz if su==b else None,sv=sv if vu==b else None,d=r['데이터생성일자'],pr=0,
   t=1 if al or any(x in m or x in r['식품명'] for x in TOP) or TREP.search(r['식품명']) else 2)
ORD=['외식(분석','가정식','외식(재료','산업체','중고','초등','외식(프랜']
for pk,k in(('15100070','D'),('15100065','R')):
  for fn in sorted(glob.glob(f'{JD}/{pk}-[0-9]*.json')):
    for r in json.load(open(fn)):
      n=r['FOOD_NM'];m=maker(r.get('REST_NM'));m=FIX.get(m,m);b='ml' if 'ml' in r['NUT_CON_SRTR_QUA'].lower() else 'g';sz,su=one(r.get('FOOD_SIZE'))
      if k=='D' and m and '_' in n:n=n.split('_',1)[1]
      n=re.sub(r'\((ICED|HOT)\)','',n).replace('_',' ')
      pr=next((i for i,o in enumerate(ORD) if r['FOOD_ORIGIN_NM'].startswith(o)),9) if k=='D' else 0
      add(k=k,n=n,cat=r['FOOD_LV3_NM'],rep=r['FOOD_LV4_NM'],mk=m,b=b,e=num(r['ENERC']),p=num(r['PROT']),f=num(r['FATCE']),c=num(r['CHOCDF']),sz=sz if su==b else None,sv=None,d=r['CRT_YMD'],pr=pr,t=1)
total=len(rows)
rows.sort(key=lambda r:(r['pr'],[-int(x) for x in re.findall(r'\d+',r['d'] or '0')],r['sz'] is None))
seen=set();s2=set();out=[]
for r in rows:
  a=(r['k'],r['key'],r['mk']);b=(r['key'],round(r['e']),round(r['p']),r['sz'])
  if a in seen or (r['k']=='P' and b in s2):continue
  seen.add(a);s2.add(b);out.append(r)
def i10(v):return '' if v is None else str(round(v*10))
def iz(v):return '' if not v or v>60000 else ('%g'%round(v,1))
def write(name,L):
  br=sorted({r['mk'] for r in L});ix={b:i for i,b in enumerate(br)}
  L.sort(key=lambda r:(r['mk'],r['n']))
  blk=['\n'.join(br),'\n'.join(r['n'] for r in L),''.join('A' if r['cat']=='주류' else 'C' if r['k']=='D' and r['cat']=='음료 및 차류' else r['k'] for r in L),''.join('m' if r['b']=='ml' else 'g' for r in L),
   ','.join(str(ix[r['mk']]) for r in L),','.join(str(round(r['e'])) for r in L)]+[','.join(i10(r[z]) for r in L) for z in('p','c','f')]+[','.join(iz(r[z]) for r in L) for z in('sz','sv')]
  t='\f'.join(blk);p=f'{OUT}/{name}.txt';open(p,'w',encoding='utf-8').write(t);print(name,len(L),len(t.encode()),len(gzip.compress(t.encode(),9)))
os.makedirs(OUT,exist_ok=True)
A=[r for r in out if r['t']==1];B=[r for r in out if r['t']==2]
write('a',A)
N=6;B.sort(key=lambda r:(r['mk'],r['n']));q=-(-len(B)//N)
for i in range(N):write('b%d'%(i+1),B[i*q:(i+1)*q])
print('원본',total+sum(skip.values()),'뺀 것',dict(skip),'겹침',total-len(out),'남음',len(out),'| 기본',len(A),'더보기',len(B),collections.Counter(r['k'] for r in A))
