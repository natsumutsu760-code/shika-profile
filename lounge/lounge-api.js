// プライベートラウンジの 入口（門番 worker.js の route() から 呼ぶ）。/api/me・/api/act・/api/room/<login>
// ログインと フォローの たしかめは worker.js の enter() / enterSoon() を そのまま 使う（ここでは 受けとるだけ）
// 玉と アメジストは OBS が 上げた KV の data ＋ 1 人ずつの 帳簿（viewer.js・ledger.js）。数は いつも 門番が 作って 渡す（ブラウザの 数は 使わない）

import { MONEY } from "./viewer.js";
import { hidden } from "./lounge-gate.js";   // 玉か アメジストが うごく やること（このときだけ KV の data を 読む。viewer.js と 同じ 一覧）
import { supportApi } from "./lounge-support.js";   // おたこまるさん 専用の 窓口（チャット）
import { fxdeskApi } from "./lounge-fxdesk.js";   // FX の 窓口（Discord の /fx → FX の Claude。2026-11-20）
import { progressApi } from "./lounge-progress.js";   // 開発の 進み具合（鹿物語の ランキングの 窓・工事中の 画面）
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const viewer = (env, id) => env.VIEWER.get(env.VIEWER.idFromName("v:" + id));
const post = (stub, path, body) => stub.fetch("https://viewer" + path, { method: "POST", body: JSON.stringify(body) });

// OBS が 上げた 記録から、その 人の 玉と アメジスト。Twitch の id（uid）で さがす
// 表示名では さがさない（日本語の 表示名は ほかの 人と 同じに できるので、他人の 玉が 見えたり 使えたり して しまう）
// OBS の 記録に まだ uid が ない 人は「わからない」（known: false。玉は 0 あつかいで、使う ことも できない）
async function wallet(env, id) {
  const d = await env.DB.get("data", "json"), v = ((d && d.viewers) || []).find((x) => x.uid != null && String(x.uid) === id);
  return v ? { balls: +v.balls || 0, res: +v.res || 0, lg: +d.lg || 0, known: true } : { balls: 0, res: 0, lg: 0, known: false };   // lg：OBS の 帳簿の 番号（この 記録に 入って いる 所まで）
}

// 入れない 人（BAN・ブロック・フォローして いない）の 部屋は 見せない。記録は 消さない（鹿さんの決め）。決まりは lounge-gate.js（闘技場と 同じ）

// 配信の 中継（鹿物語の ランキングの 窓）：門番の /api/relay（OBS の 鍵で 入る。たしかめるのは worker.js）から。
// いま 派遣中の 材料（lounge-relay.js）。入れない 人の 分は 出さない。Twitch の id は 出さない
export async function relayList(env) {
  const r = await env.LOUNGE.get(env.LOUNGE.idFromName("lounge")).fetch("https://lounge/relay");
  const j = await r.json().catch(() => ({ list: [] })), gate = await env.DB.get("gate", "json");
  return { now: j.now || Date.now(), list: (j.list || []).filter((e) => !hidden(gate, e.id)).map(({ id, ...e }) => e) };
}

// ネビュラ（鹿物語）の 帯で 戦う 視聴者の ペット（2026-11-12 鹿さんの カード）：/api/nebpet?id=<Twitch の id>。OBS の 鹿物語が 上げる 鍵（UPLOAD_KEY）で 読む
// worker.js を 直さずに すむ よう、鍵は ここで 確かめる（worker.js の sameKey と 同じ 比べ方）。いまの ペット（1 匹目）の 戦う 形と 名前だけ。入れない 人・ペットが いない 人は pet: null（鹿物語は 精鋭 POM に）
const NEB_CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Authorization", "Access-Control-Max-Age": "86400" };
const sha = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
async function obsKey(req, env) {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get("Authorization") || ""), a = m ? m[1].trim() : "";
  if (!a || !env.UPLOAD_KEY) return false;
  const x = await sha(a), y = await sha(env.UPLOAD_KEY);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
export async function nebPet(env, id) {
  id = String(id || ""); if (!/^\d{1,20}$/.test(id)) return { pet: null };
  const gate = await env.DB.get("gate", "json"); if (hidden(gate, id)) return { pet: null };
  const r = await viewer(env, id).fetch("https://viewer/fighter"); if (!r.ok) return { pet: null };
  const j = await r.json().catch(() => null);
  return { pet: j && j.f && j.f.stats ? { name: (j.card && j.card.pet && j.card.pet.name) || j.f.name || "", f: j.f } : null };
}
async function nebApi(req, env, url) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: NEB_CORS });
  const H = { ...NEB_CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (req.method !== "GET") return new Response(JSON.stringify({ error: "method" }), { status: 405, headers: H });
  if (!(await obsKey(req, env))) return new Response(JSON.stringify({ error: "key" }), { status: 401, headers: H });
  return new Response(JSON.stringify(await nebPet(env, url.searchParams.get("id"))), { headers: H });
}

const staff = (gate, id) => !!gate && (id === gate.owner || !!(gate.mods && gate.mods[id]));   // 配信者と モデレーター
const market = (env) => env.MARKET.get(env.MARKET.idFromName("market"));

// 競りの 確かめの 口（2026-12-03 鹿さんの カード「両方 作る」。競りで 落札した 品が 受け取れない 報告で、外から 見る 口が なかった）
//   /api/check/au?name=<名前の 一部>（または &id=<Twitch の id>）。門番の 鍵（UPLOAD_KEY）で 読む（こちらの Claude が 中継の 鍵で 読む）。読む だけ
//   市場で 出品（終わって 7 日 まで）と 送る 箱の のこりを さがし、関わった 人（5 人 まで）の 記録で 届いた 知らせ・素材と あずかり箱を 見る
//   見る 順：さがした id の 人 → 名前が 当たった 人 → ほかの 買った・入札した 人 → ほかの 出品した 人（Twitch の id は 数字なので Map で 順を 守る。確かめ役の 指摘）。もれた 人は more に。見る 順は 返事の order（recs の キーは JSON で 数の 順に ならぶ）
//   さがした id の 人は 出品で しぼらず 記録 20 こと あずかり箱 ぜんぶ・記録に ある 品の 倉庫の 数を 返す（出品が 消えた あと・べつの 出品が 残って いる ときも 古い 落札が 見える）
//   名前は 出品に 残る 表示名（ログイン名では ない。大文字小文字を 問わず ふくむ）。出品が 消えた あと（7 日 すぎ）は id で さがす
const ID_RE = /^\d{1,20}$/;
async function checkAu(req, env, url) {
  const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (req.method !== "GET") return out({ error: "method" }, 405);
  if (!(await obsKey(req, env))) return out({ error: "key" }, 401);
  const name = String(url.searchParams.get("name") || "").trim().slice(0, 40), id = String(url.searchParams.get("id") || ""), qid = ID_RE.test(id) ? id : "";
  if (!name && !qid) return out({ error: "name か id を わたして" }, 400);
  const qs = new URLSearchParams({ ...(name ? { name } : {}), ...(qid ? { id: qid } : {}) });
  let m; try { m = await (await market(env).fetch("https://market/au/audit?" + qs)).json(); } catch (e) { return out({ error: "market" }, 502); }
  const q = name.toLowerCase(), hit = (s) => !!q && String(s || "").toLowerCase().includes(q);
  const people = new Map(), add = (pid, rank, L) => {
    const p = people.get(pid) || { rank, lids: new Set(), ids: new Set() }; p.rank = Math.min(p.rank, rank); people.set(pid, p);
    if (L) { p.lids.add(L.lid); const k = L.item && (L.item.k === "equip" ? L.item.base : L.item.id); if (k) p.ids.add(k); }
  };
  if (qid) add(qid, 0, null);
  for (const L of m.list || []) {
    if (L.buyer) add(L.buyer, hit(L.buyerName) ? 1 : 2, L);
    if (L.bid && L.bid.by) add(L.bid.by, hit(L.bid.name) ? 1 : 2, L);
    if (L.by) add(L.by, hit(L.name) ? 1 : 3, L);   // 出品した 人（代金・もどった 品）
  }
  const order = [...people.entries()].sort((x, y) => x[1].rank - y[1].rank), recs = {};
  for (const [pid, p] of order.slice(0, 5)) {
    const s = new URLSearchParams({ ...(pid === qid ? {} : { lids: [...p.lids].join(",") }), ids: [...p.ids].join(",") });   // さがした id の 人は 出品で しぼらない（品の 種類だけ。倉庫の 数を 出す）
    try { recs[pid] = await (await viewer(env, pid).fetch("https://viewer/au-audit?" + s)).json(); } catch (e) { recs[pid] = { ok: false, why: "記録に つながらない" }; }
  }
  return out({ ...m, order: order.slice(0, 5).map(([pid]) => pid), more: order.slice(5).map(([pid]) => pid), recs });
}

// h：{ enter, enterSoon, displayName } を worker.js から わたす
export async function loungeApi(req, env, url, h) {
  if (url.pathname.startsWith("/api/support")) return supportApi(req, env, url, h);
  if (url.pathname.startsWith("/api/fxdesk/")) return fxdeskApi(req, env, url);   // FX の 窓口（Discord の 署名・門番の 鍵で 確かめる）
  if (url.pathname === "/api/progress") return progressApi(req, env, url);
  if (url.pathname === "/api/nebpet") return nebApi(req, env, url);   // ネビュラの 帯（OBS の 鍵）
  if (url.pathname === "/api/check/au") return checkAu(req, env, url);   // 競りの 確かめの 口（門番の 鍵。2026-12-03）
  if (url.pathname === "/api/me" && req.method === "GET") {
    const e = await h.enter(req, env); if (e.res) return e.res;
    const stub = viewer(env, e.who.id);
    const w = await wallet(env, e.who.id);
    let me = await (await post(stub, "/init", { id: e.who.id, login: e.who.login, wallet: w })).json();
    if (!me.nameAt || Date.now() - me.nameAt > 864e5) me = await (await post(stub, "/init", { id: e.who.id, login: e.who.login, wallet: w, name: await h.displayName(e.who) })).json();   // 表示名は 1 日 1 回だけ Twitch に きく
    const vk = "vl:" + e.who.login.toLowerCase(); if ((await env.DB.get(vk)) !== e.who.id) await env.DB.put(vk, e.who.id);   // login → id（部屋を 見に 行く ため）
    return J(me);
  }
  if (url.pathname === "/api/act" && req.method === "POST") {
    const e = await h.enterSoon(req, env); if (e.res) return e.res;
    let body; try { body = await req.json(); } catch (x) { return J({ ok: false, why: "こわれた 頼み" }, 400); }
    if (!body || typeof body !== "object") return J({ ok: false, why: "こわれた 頼み" }, 400);
    const r = await post(viewer(env, e.who.id), "/act", { body, wallet: MONEY.test(String(body.a)) ? await wallet(env, e.who.id) : null });   // ブラウザが 送った 数は 使わない
    return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const m = /^\/api\/room\/([A-Za-z0-9_]{1,25})$/.exec(url.pathname);
  if (m && req.method === "GET") {
    const e = await h.enterSoon(req, env); if (e.res) return e.res;
    const id = await env.DB.get("vl:" + m[1].toLowerCase()), gate = await env.DB.get("gate", "json");
    if (!id || hidden(gate, id)) return J({ error: "none" }, 404);
    const r = await viewer(env, id).fetch("https://viewer/public");
    return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }
  // みんなの依頼の 板（出す・届ける・取り下げるは /api/act。ここは 見る・通報・ひとことを 消す）
  if (url.pathname === "/api/board" && req.method === "GET") {
    const e = await h.enterSoon(req, env); if (e.res) return e.res;
    const gate = await env.DB.get("gate", "json"), me = e.who.id, st = staff(gate, me);
    const { list } = await (await market(env).fetch("https://market/list")).json();
    return J({ staff: st, list: list.filter((x) => x.by === me || !hidden(gate, x.by)).map((x) => ({   // 入れない 人の 依頼は 見せない
      rid: x.rid, name: x.name, want: x.want, reward: x.reward, until: x.until, mine: x.by === me,
      note: x.note && (!x.hidden || st) ? x.note : null, ...(st ? { hidden: x.hidden, reports: x.reports } : {}) })) });   // 文は 画面で かならず エスケープして 出す
  }
  if ((url.pathname === "/api/board/report" || url.pathname === "/api/board/notedel") && req.method === "POST") {
    const e = await h.enterSoon(req, env); if (e.res) return e.res;
    let b; try { b = await req.json(); } catch (x) { return J({ ok: false, why: "こわれた 頼み" }, 400); }
    if (typeof b.rid !== "string" || b.rid.length > 100) return J({ ok: false, why: "依頼を えらんで" }, 400);
    const del = url.pathname.endsWith("notedel");
    if (del && !staff(await env.DB.get("gate", "json"), e.who.id)) return J({ ok: false, why: "配信者と モデレーターだけ" }, 403);
    const r = await market(env).fetch("https://market/" + (del ? "notedel" : "report"), { method: "POST", body: JSON.stringify({ rid: b.rid, by: e.who.id }) });
    return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  }
  return null;   // ラウンジの 入口では ない
}
