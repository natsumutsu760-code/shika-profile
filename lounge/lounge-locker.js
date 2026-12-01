// 個人ロッカー（隠れ家の 施設。2026-12-01 鹿さん「ボーダーゾーンの資材で作る隠れ家の施設にlv3まで強化できる個人ロッカーを追加してください。」・カード 4 回。docs/mono-link-locker.md）
// なかまを ペットの 派遣とは 別に ふつうの 派遣へ 送る。枠ごとに 1 つずつ・周回も 枠ごと。枠と 1 枠の なかまは 個人ロッカーの Lv（facilities.js の LOCKER）
// - 計算・うけとり・周回は ペットの 派遣と 同じ 関数（lounge-game.js の tripStart・tripDone・tripCollect・loopNew・loopSet・loopAfter）を、
//   その 枠の 箱（rec.trips・rec.loop を 枠の 物に した 記録。slotRec）で 呼ぶ。設定は ペットの 派遣と 同じ（行き先・時間・目的・道具・保険・情報屋・運び屋・周回）
// - 遭遇戦は なし（鹿さんの カード 2「1。遭遇戦は無し。」）。侵入は 起きて 先頭の なかまが 戦うが、配信の 帯には 出さない（カード 4。viewer.js は 中継に 出さない）
// - 派遣中の 子は パーティ・坑道・集合住宅・配合 などに 出せない（awayOf）。パーティ・坑道・集合住宅に いる 子は 送れない〔C〕
// 記録：rec.lk = { s: { "1": { trips: [派遣], loop: 周回 | null, m: [前に 送った なかまの uid] } } }
import { tripStart, tripDone, tripCollect, tripView, loopNew, loopSet, loopSeen, loopAfter, lkTripsOf, lkAwayOf, awayOf } from "./lounge-game.js";
import { SNACK_NEED, rankOf } from "./game.js";
import { lockerSlots, lockerMates } from "./facilities.js";

export const LK_KEEP = 1;   // 枠ごとに のこす 帰った 派遣（結果を 見る・設定を のこす ため。ペットの 派遣は 10 件）
export const lkLv = (rec) => Math.max(0, Math.floor(((rec && rec.hideout) || {}).locker || 0));
const box = (rec, k) => { rec.lk ||= { s: {} }; rec.lk.s ||= {}; return (rec.lk.s[k] ||= { trips: [], loop: null }); };
// その 枠の 箱：rec.trips と rec.loop だけ 枠の 物に した 記録（ほかの 読み書きは もとの 記録へ）
export function slotRec(rec, k) {
  const S = box(rec, k);
  return new Proxy(rec, {
    get: (t, p) => (p === "trips" ? S.trips : p === "loop" ? S.loop : Reflect.get(t, p)),
    set: (t, p, v) => { if (p === "trips") S.trips = v; else if (p === "loop") S.loop = v; else t[p] = v; return true; },
  });
}
// 個人ロッカーの 派遣 ぜんぶ（帰った 物も）・出かけて いるか（lounge-game.js に 置いた。ほかの 遊びの 確かめも 同じ 物を 使う）
export const lkTrips = lkTripsOf, lkAway = lkAwayOf;
export { awayOf };
// 送れない わけ（送れれば ""）。帰って きた 派遣は 数えない（周回の つぎの 出発も これで 見る）
export function mateBusy(rec, c) {
  if (!c) return "いない";
  if (c.gauge < SNACK_NEED[rankOf(c)]) return "まだ なかよしで ない";   // パーティに 入れるのと 同じ〔C〕
  if ((rec.party || []).includes(c.uid)) return "パーティに いる";
  if ((rec.trips || []).some((t) => !t.done && t.party.includes(c.uid))) return "ペットと 出かけて いる";
  if (lkAway(rec, c.uid)) return "ロッカーの 派遣に 出て いる";
  if (rec.mine && (rec.mine.on || []).some((w) => w.uid === c.uid)) return "坑道で 掘って いる";
  if (rec.td && rec.td.res && Object.values(rec.td.res).some((r) => r && r.uid === c.uid)) return "集合住宅に 住んで いる";
  if (rec.td && rec.td.lent && rec.td.lent[c.uid]) return "ほかの 人の 集合住宅に 助けに 行って いる";
  return "";
}
// 送る なかま（{ k, mates } か { why }）
function moOf(rec, k, uids) {
  const lv = lkLv(rec), m = lockerMates(lv);
  const list = Array.isArray(uids) ? [...new Set(uids.filter((u) => typeof u === "string"))] : [];
  if (!list.length) return { why: "送る なかまを えらんで" };
  if (list.length > m) return { why: `1 枠に なかまは ${m} 体まで` };
  const mates = [];
  for (const u of list) {
    const c = (rec.tamed || []).find((x) => x.uid === u);
    if (!c) return { why: "その 子は いない" };
    const w = mateBusy(rec, c); if (w) return { why: `${c.name || "その 子"}は ${w}` };
    mates.push(c);
  }
  return { k: +k, mates };
}
const slotOk = (rec, k) => { const n = lockerSlots(lkLv(rec)); return /^[1-9]$/.test(String(k)) && +k <= n; };

// 記録を 小さく する（記録は 1 つの 値で 128KB まで。7 枠ぶん ふえる ため。2026-12-01 確かめ役の 指摘）
// - 出かけて いる 派遣は その まま（戦う 形 team は 出かけ中の 画面が 門番と 同じ 道のりを 描く ために いる。確かめ役の 2 回目の 指摘）
// - 帰った 派遣：「これまでの冒険」と 出発の 設定を のこす ための 分だけ（got は 探索率・たおした 数・帰り方・装備の 数）
const slimDone = (t) => { if (!t || !t.got || t.got.slim) return t; const g = t.got; return { ...t, got: { slim: 1, ratio: g.ratio, kills: g.kills, reason: g.reason, equip: (g.equip || []).map(() => 0) } }; };
// 出発（b：ペットの 派遣と 同じ ＋ k：枠・mates：なかまの uid）
export function lkStart(rec, b, now, seed) {
  if (!lkLv(rec)) return { ok: false, why: "隠れ家に 個人ロッカーを 作ると 送れる" };
  if (!slotOk(rec, b.k)) return { ok: false, why: "その 枠は まだ ない" };
  const k = String(b.k), R = slotRec(rec, k);
  if (R.trips.some((t) => !t.done)) return { ok: false, why: "その 枠は もう 出かけて いる" };
  const mo = moOf(rec, k, b.mates); if (mo.why) return { ok: false, why: mo.why };
  const s = tripStart(R, { ...b, noenc: 1 }, now, seed, false, null, mo);
  if (!s.ok) return s;
  loopNew(R, b, now); if (R.loop) R.loop.cfg.mates = mo.mates.map((c) => c.uid);
  box(rec, k).m = mo.mates.map((c) => c.uid);
  s.sim.k = +k; s.k = +k;
  return s;
}
// 計算が 終わった（viewer.js の アラーム）
export function lkDone(rec, sim) { return !!sim && slotOk(rec, sim.k) && tripDone(slotRec(rec, String(sim.k)), sim); }
// うけとる。周回中なら つぎの 出発（next）も
export function lkCollect(rec, b, now, seed) {
  if (!slotOk(rec, b.k)) return { r: { ok: false, why: "その 枠は まだ ない" } };
  const k = String(b.k), R = slotRec(rec, k), t = R.trips.find((x) => !x.done && (!b.uid || x.uid === b.uid)), g = t && t.got;
  const r = tripCollect(R, b, now);
  if (!r.ok || !g) return { r, t };
  const L = R.loop, next = L && L.on ? loopAfter(R, g, r, now, seed, moOf(rec, k, L.cfg.mates || t.party)) : null;
  if (next && next.ok) next.sim.k = +k;
  const S = box(rec, k); S.trips = [...S.trips.filter((x) => !x.done), ...S.trips.filter((x) => x.done).slice(-LK_KEEP).map(slimDone)];   // 記録を 小さく（7 枠 × 10 件だと 記録の 上限 128KB に 近づく）
  return { r, t, next };
}
// 周回の アラーム：帰って きた 枠を うけとって また 出発（帰って いない・計算中・周回 なしは null）
export function lkLoopStep(rec, k, now, seed) {
  const R = slotRec(rec, String(k)), L = R.loop, t = R.trips.find((x) => !x.done);
  if (!L || !L.on || !t || t.calc || now < t.end) return null;
  return lkCollect(rec, { k, uid: t.uid }, now, seed);
}
// 周回の ボタン・まとめを 見た
export function lkLoopSet(rec, b, now) {
  if (!slotOk(rec, b.k)) return { ok: false, why: "その 枠は まだ ない" };
  const R = slotRec(rec, String(b.k)), r = loopSet(R, b, now), t = R.trips.find((x) => !x.done);
  if (r.ok && R.loop && R.loop.on && t) R.loop.cfg.mates = t.party.slice();
  return r;
}
export function lkLoopSeen(rec, b) { return slotOk(rec, b.k) ? loopSeen(slotRec(rec, String(b.k))) : { ok: false, why: "その 枠は まだ ない" }; }
// 枠の 番号（周回中・計算中の 枠を さがす）
export const lkSlots = (rec) => Object.keys((rec && rec.lk && rec.lk.s) || {});
// 周回の アラームを 鳴らす いちばん 早い 時間（周回中で 帰る 時間）。なければ null。計算中の 枠は 計算の 箱（viewer.js の "lsim:枠"）の アラームで 進む
export function lkWake(rec, now) {
  let at = null;
  for (const k of lkSlots(rec)) {
    const S = rec.lk.s[k], t = (S.trips || []).find((x) => !x.done); if (!t || t.calc || !(S.loop && S.loop.on)) continue;
    const w = Math.max(now, t.end); if (at == null || w < at) at = w;
  }
  return at;
}
// /api/me：個人ロッカーの ようす（枠ごとの 派遣・周回・前に 送った なかま）と、送れない なかまの わけ
export function lkView(rec, now) {
  const lv = lkLv(rec); if (!lv) return null;
  const n = lockerSlots(lv), s = [];
  for (let k = 1; k <= n; k++) { const S = (rec.lk && rec.lk.s && rec.lk.s[k]) || { trips: [], loop: null }; s.push({ k, trips: (S.trips || []).map((t) => tripView(t, now)), loop: S.loop || null, m: S.m || [] }); }
  const busy = {}; for (const c of rec.tamed || []) { const w = mateBusy(rec, c); if (w) busy[c.uid] = w; }
  return { lv, slots: n, mates: lockerMates(lv), s, busy };
}
