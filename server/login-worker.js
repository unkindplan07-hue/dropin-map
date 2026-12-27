/* 카카오·네이버 로그인을 Firebase 로그인으로 바꿔 주는 작은 서버 (Cloudflare Workers).
   앱이 받은 1회용 코드를 카카오나 네이버에 확인하고, 맞으면 Firebase가 알아보는 표를 만들어 돌려줌.
   비밀 값은 이 파일에 적지 않고 Cloudflare의 "변수 및 비밀"에만 넣음:
     KAKAO_ID, KAKAO_SECRET, NAVER_ID, NAVER_SECRET   각 개발자 센터에서 받은 값
     SA_EMAIL, SA_KEY                                 Firebase 프로젝트의 서비스 계정 메일과 비밀 키(역할 없이 만든 것)
   이름, 메일, 전화번호는 받지도 저장하지도 않음. 회원 구분 번호만 씀 */
const APP = "https://unkindplan07-hue.github.io";
const BACK = APP + "/dropin-map/login.html";

const enc = new TextEncoder();
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const form = (o) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body: new URLSearchParams(o) });
class Bad extends Error {}

async function json(url, opt) {
  const r = await fetch(url, opt);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Bad("PROVIDER");
  return j;
}

/* 1회용 코드로 회원 구분 번호를 받음. bye면 탈퇴하는 중이라 앱과의 연결도 끊음 */
const WHO = {
  async kakao(env, code, state, bye) {
    const t = await json("https://kauth.kakao.com/oauth/token", form({ grant_type: "authorization_code", client_id: env.KAKAO_ID, client_secret: env.KAKAO_SECRET, redirect_uri: BACK, code }));
    const h = { headers: { Authorization: "Bearer " + t.access_token } };
    const u = await json("https://kapi.kakao.com/v2/user/me", h);
    if (bye) await json("https://kapi.kakao.com/v1/user/unlink", { method: "POST", ...h }).catch(() => {});
    return u.id;
  },
  async naver(env, code, state, bye) {
    const id = { client_id: env.NAVER_ID, client_secret: env.NAVER_SECRET };
    const t = await json("https://nid.naver.com/oauth2.0/token", form({ grant_type: "authorization_code", ...id, code, state }));
    const u = await json("https://openapi.naver.com/v1/nid/me", { headers: { Authorization: "Bearer " + t.access_token } });
    if (bye) await json("https://nid.naver.com/oauth2.0/token", form({ grant_type: "delete", ...id, access_token: t.access_token, service_provider: "NAVER" })).catch(() => {});
    return u.response && u.response.id;
  },
};

async function ticket(env, uid) {
  const pem = env.SA_KEY.replace(/\\n/g, "\n").replace(/-----[^-]+-----|["\s]/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const body = [{ alg: "RS256", typ: "JWT" }, { iss: env.SA_EMAIL, sub: env.SA_EMAIL, aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit", iat: now, exp: now + 300, uid }]
    .map((o) => b64(enc.encode(JSON.stringify(o)))).join(".");
  return body + "." + b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(body)));
}

export default {
  async fetch(req, env) {
    const head = { "Access-Control-Allow-Origin": APP, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store", Vary: "Origin" };
    const say = (code, o) => Response.json(o, { status: code, headers: head });
    const no = (code, why) => say(code, { error: { message: why } });
    if (req.headers.get("Origin") !== APP) return no(403, "ORIGIN");
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: head });
    if (req.method !== "POST") return no(405, "METHOD");
    const q = await req.json().catch(() => null);
    const ok = (v) => typeof v === "string" && v.length > 0 && v.length < 1000;
    if (!q || !Object.hasOwn(WHO, q.p) || !ok(q.code) || !ok(q.state)) return no(400, "INPUT");
    const P = q.p.toUpperCase();
    if (![P + "_ID", P + "_SECRET", "SA_EMAIL", "SA_KEY"].every((k) => env[k])) return no(400, "OPERATION_NOT_ALLOWED");
    try {
      const id = await WHO[q.p](env, q.code, q.state, q.bye === true);
      if (!id) throw new Bad("PROVIDER");
      /* 보안 규칙이 영어와 숫자만 받아서, 번호를 섞어 짧은 회원 번호로 만듦. 같은 사람은 늘 같은 번호 */
      const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(q.p + ":" + id)))].map((b) => b.toString(16).padStart(2, "0")).join("");
      return say(200, { token: await ticket(env, q.p[0] + h.slice(0, 40)) });
    } catch (e) {
      return e instanceof Bad ? no(400, e.message) : no(500, "SERVER");
    }
  },
};
