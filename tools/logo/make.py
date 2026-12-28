"""박스 로고 만들기: 화질을 높이고 배경을 지워 네 장(기본, -l 상세, -p 지도, -c 캘린더)을 만듦
python3 tools/logo/make.py <작업 폴더> <나올 폴더> b2=그림.webp b28=묶음.webp#11 b95=그림.png:back ...
  #11   작업판 묶음 그림(4x4)의 칸. boxes.json의 im이 27이면 logos/s1.webp#11 (27을 16으로 나눈 몫과 나머지)
  :방식 auto가 틀렸을 때만. dark 흰 바탕의 검은 로고 / color 흰 바탕의 색 로고 / back 색 바탕(바탕색 테두리를 남김) / alpha 이미 투명함
끝나면 나올 폴더의 sheet.png에서 밝은·어두운 바탕을 모두 눈으로 볼 것"""
import sys, os
W, OUT, ARGS = sys.argv[1], sys.argv[2], sys.argv[3:]
sys.path.insert(0, os.path.join(W, "py"))
import numpy as np, cv2, ncnn
from scipy import ndimage as N
from PIL import Image
os.makedirs(OUT, exist_ok=True)
SZ, P, WHITE = 1200, 90, (255, 255, 255)
net = ncnn.Net(); net.opt.num_threads = 4
M = os.path.join(W, "model", "realesrgan-x4plus-anime"); net.load_param(M + ".param"); net.load_model(M + ".bin")

def upscale(i):
    i = i.convert("RGB")
    if max(i.size) > 320: i.thumbnail((320, 320), Image.LANCZOS)
    a = cv2.copyMakeBorder(np.asarray(i), 8, 8, 8, 8, cv2.BORDER_REPLICATE)
    x = np.ascontiguousarray(a.transpose(2, 0, 1).astype(np.float32) / 255)
    e = net.create_extractor(); e.input("data", ncnn.Mat(x)); _, o = e.extract("output")
    o = (np.clip(np.array(o).transpose(1, 2, 0), 0, 1) * 255).astype(np.uint8)[32:-32, 32:-32]
    return big(Image.fromarray(o))
def big(i):
    s = SZ / max(i.size); return np.asarray(i.resize((round(i.width * s), round(i.height * s)), Image.LANCZOS)).astype(float)
def square(i):
    m = max(i.size)
    if i.width == i.height: return i
    c = i.getpixel((0, 0)); o = Image.new(i.mode, (m, m), c); o.paste(i, ((m - i.width) // 2, (m - i.height) // 2)); return o
def disk(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def grow(m, r, close):
    p = close + r + 20; m = np.pad(m.astype(np.uint8), p)
    m = N.binary_fill_holes(cv2.morphologyEx(m, cv2.MORPH_CLOSE, disk(close))).astype(np.uint8)
    m = cv2.GaussianBlur(cv2.dilate(m, disk(r)).astype(np.float32), (0, 0), 3)
    return np.clip((m - .5) * 4.8 + .5, 0, 1)[p:-p, p:-p]
def under(top, c, a):
    t = top[..., 3:]; b = a[..., None] * (1 - t); o = t + b
    return np.dstack([(top[..., :3] * t + np.array(c, float) * b) / np.maximum(o, 1e-6), o])
def specks(m, n):
    lab, k = N.label(m)
    for j, v in enumerate(N.sum(m, lab, range(1, k + 1))):
        if v < n: m[lab == j + 1] = False
    return m
def pad(i): return np.pad(i, ((P, P), (P, P), (0, 0)))
def save(i, name, side, bw, bh, q, tight=False):
    y, x = np.where(i[..., 3] > .03); i = i[y.min():y.max() + 1, x.min():x.max() + 1]
    z = Image.fromarray(np.dstack([np.clip(i[..., :3], 0, 255), i[..., 3] * 255]).round().astype(np.uint8), "RGBA").convert("RGBa")
    s = min(bw / z.width, bh / z.height); z = z.resize((max(1, round(z.width * s)), max(1, round(z.height * s))), Image.LANCZOS).convert("RGBA")
    if not tight:
        o = Image.new("RGBA", (side, side), (0, 0, 0, 0)); o.paste(z, ((side - z.width) // 2, (side - z.height) // 2)); z = o
    z.save(os.path.join(OUT, name + ".webp"), quality=q, method=6, alpha_quality=95)

def guess(i, x):
    if i.mode == "RGBA" and np.mean(np.asarray(i)[..., 3] < 10) > .05: return "alpha", ""
    e = np.concatenate([x[:24].reshape(-1, 3), x[-24:].reshape(-1, 3), x[:, :24].reshape(-1, 3), x[:, -24:].reshape(-1, 3)])
    bg = np.median(e, 0); off = np.mean(np.abs(e - bg).max(1) > 40)
    warn = "바탕이 고르지 않음: 사진이나 간판일 수 있음" if off > .25 else ""
    if bg.min() > 225:
        sat = np.mean((x.max(2) - x.min(2) > 60) & (x.min(2) < 200))
        return ("color" if sat > .004 else "dark"), warn
    return "back", warn

def make(i, mode):
    i = square(i.convert("RGBA") if i.mode in ("RGBA", "LA", "P") else i.convert("RGB"))
    flat = i
    if i.mode == "RGBA": flat = Image.new("RGB", i.size, WHITE); flat.paste(i, (0, 0), i)
    x = upscale(flat); auto, warn = guess(i, x); mode = mode or auto
    L = x @ [.299, .587, .114]
    if mode == "dark":
        core = L < 90; ink = np.median(x[core], 0) if core.any() else np.zeros(3)
        a = np.clip((205 - L) / 145, 0, 1); a[~specks(a > .5, 60) & (a > .5)] = 0
        A = pad(np.dstack([np.full(x.shape, 1.) * ink, a])); return mode, warn, A, under(A, WHITE, grow(A[..., 3] > .5, 34, 22))
    if mode in ("color", "alpha"):
        if mode == "alpha": col, a = x, np.clip((big(i.getchannel("A").convert("RGB"))[..., 0] / 255 - .5) * 2 + .5, 0, 1)
        else:
            w = x.min(2) > 225; lab, _ = N.label(w); ed = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bg = np.isin(lab, ed[ed > 0])
            e = N.binary_dilation(bg, iterations=5) & ~bg; a = np.where(bg, 0, 1.); a = np.where(e, np.clip((245 - x.min(2)) / 110, 0, 1), a)
            col = np.where(e[..., None], np.clip((x - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255), x)
        A = pad(np.dstack([col, a])); return mode, warn, A, under(A, WHITE, grow(A[..., 3] > .5, 34, 22))
    R = np.median(np.concatenate([x[:24].reshape(-1, 3), x[:, :24].reshape(-1, 3), x[:, -24:].reshape(-1, 3)]), 0)   # 색 바탕
    d = np.abs(x - R).max(2); m = specks(d > 70, 120); C = np.where((d < 28)[..., None], R, x)
    C = np.pad(C, ((P, P), (P, P), (0, 0)), constant_values=0); C[:P] = C[-P:] = R; C[:, :P] = C[:, -P:] = R
    a = grow(np.pad(m, P), 26, 30); A = np.dstack([C, a]); return mode, warn, A, under(A, WHITE, grow(a > .5, 26, 4))

done = []
for s in ARGS:
    k, f = s.split("=", 1); mode = ""
    if f.rsplit(":", 1)[-1] in ("dark", "color", "back", "alpha"): f, mode = f.rsplit(":", 1)
    f, _, c = f.partition("#"); i = Image.open(f)
    if c: c, q = int(c), i.width // 4; i = i.convert("RGB").crop((c % 4 * q, c // 4 * q, c % 4 * q + q, c // 4 * q + q))
    small = min(i.size) < 150; mode, warn, A, B = make(i, mode)
    save(A, k, 256, 242, 242, 90); save(A, k + "-l", 800, 664, 744, 86); save(B, k + "-p", 224, 212, 212, 92); save(B, k + "-c", 0, 240, 240, 92, True)
    y = (A[..., :3] @ [.299, .587, .114]); v = A[..., 3] > .5; iv = mode in ("dark", "color", "alpha") and np.mean(y[v] < 90) > .35
    print(k, mode, "LOGOK에도 넣기(어두움)" if iv else "", warn, "원본이 작음" if small else "", flush=True); done.append(k)
o = Image.new("RGB", (max(1, len(done)) * 300, 1500), "#fff")
for n, k in enumerate(done):
    for j, (s, c) in enumerate((("", "#fff"), ("-l", "#ddd"), ("-l", "#121212"), ("-p", "#7ab"), ("-c", "#FF7A3D"))):
        z = Image.open(os.path.join(OUT, k + s + ".webp")).convert("RGBA"); z.thumbnail((280, 280)); t = Image.new("RGB", (300, 300), c); t.paste(z, ((300 - z.width) // 2, (300 - z.height) // 2), z); o.paste(t, (n * 300, j * 300))
o.save(os.path.join(OUT, "sheet.png"))
