"""새 맛집 글 알림. Firestore의 meta/new(마지막 새 글 시각)가 바뀌었으면 이슈에 댓글을 남김. 마지막으로 알린 시각은 이슈 본문에 적어 둠"""
import json, os, re, urllib.error, urllib.request

GH = os.environ.get("GH_API", "https://api.github.com") + "/repos/" + os.environ["REPO"]
OWNER = os.environ["OWNER"]
BOT = "github-actions[bot]"
TITLE = "🍽️ 새 맛집 글 알림"


def call(url, method="GET", body=None, gh=False):
    h = {"Content-Type": "application/json"}
    if gh:
        h.update({"Authorization": "Bearer " + os.environ["GH_TOKEN"], "Accept": "application/vnd.github+json"})
    r = urllib.request.Request(url, method=method, headers=h, data=json.dumps(body).encode() if body else None)
    with urllib.request.urlopen(r, timeout=30) as f:
        return json.load(f)


def last_post():
    s = open("fb.js", encoding="utf8").read()
    key, project = (re.search(k + r':"([^"]+)"', s).group(1) for k in ("key", "project"))
    base = os.environ.get("FS_API", "https://firestore.googleapis.com")
    try:
        d = call(f"{base}/v1/projects/{project}/databases/(default)/documents/meta/new?key={key}")
        return d["fields"]["at"]["timestampValue"]
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return "없음"  # 아직 새 글이 한 번도 없음
        if e.code == 403:
            print("::warning::Firebase 규칙에 meta/new가 아직 없어요")
            return "없음"
        raise


def body(at):
    return f"새 맛집 글이 올라오면 여기에 댓글이 달려요. 이 이슈를 지우거나 닫지 마세요.\n\n<!-- at:{at} -->"


at = last_post()
found = [i for i in call(GH + "/issues?state=open&per_page=100&creator=github-actions%5Bbot%5D", gh=True) if i["title"] == TITLE and i["user"]["login"] == BOT]
if not found:
    n = call(GH + "/issues", "POST", {"title": TITLE, "body": body(at)}, True)["number"]
    call(f"{GH}/issues/{n}/comments", "POST", {"body": f"@{OWNER} 알림이 켜졌어요. 새 맛집 글이 올라오면 이렇게 알려드려요."}, True)
    print("알림 이슈를 만듦", n)
else:
    i = found[0]
    m = re.search(r"<!-- at:(.*?) -->", i["body"] or "")
    if at == "없음" or m and m.group(1) == at:
        print("새 글 없음")
    else:
        call(f"{GH}/issues/{i['number']}/comments", "POST", {"body": f"@{OWNER} 새 맛집 글이 올라왔어요. 앱의 **내 기록 → 톱니바퀴 → 맛집·주절주절 관리**에서 확인해 주세요."}, True)
        call(f"{GH}/issues/{i['number']}", "PATCH", {"body": body(at)}, True)
        print("알림 보냄")
