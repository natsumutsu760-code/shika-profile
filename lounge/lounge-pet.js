// プライベートラウンジ：ペットの 育て方（スキルツリー・サブツリー・手で 振る ステータス・ガンビット・オートの 作戦・装備）となかまの 装備
// 決まりは docs/mono-link-pet-battle.md の「タイプ（役割）とスキルツリー」「ガンビット」「装備アクセサリー」
// - ペット 1 匹は 職業ツリー 1 本 ＋ サブツリー 3 本（研究した 敵の ツリー）。SP は Lv ごとに 10 で、4 本で 同じ 入れ物から 使う
// - ノードは 自分で 取る か、自動（ふつうは 左の 道。分岐は えらべる）。自動に して おくと Lv が 上がる たびに 取る
// - 職業を かえると 前の 職業の 技から 1 つだけ 持ちこせる。振り直しと 職業を かえるのは 1 日 1 回 無料、2 回目から 玉（鹿さんの決め、2026-10-24。値段は 案）
// - 装備は あたま・くび・うで・あし・武器・オフハンド・アクセサリー ×3 の 9 枠（鹿さんの決め、2026-10-25。前の「おまけ」は 武器）。なかまも 付けられる。付けて いる 装備は 合成・納める・依頼の お礼に 使えない
import { COUNTS } from "./main-trees.js";
import { ELITE_TREES, CODE_NEED } from "./game.js";   // クローラーの 精鋭の ツリー（解析 100% で サブの 枠に。2026-11-13 M-031 ③）
import { sale } from "./lounge-stock.js";
import { UNIQUE_MAX } from "./unique-equip.js";   // ユニーク装備は 1 匹に 2 つまで（鹿さんの 決め、2026-10-26。2026-11-05 に 門番で 守る ように した）
import { detailOpen, detailPct, nutOf } from "./nutrition.js";   // 栄養の 詳細ステータスを 戦いへ（A15）
import { PETS, PLANS, gambitSlots, SHAPE, SP_PER_LV, SET_SLOTS, TREE_SLOTS, PASSIVE_SLOTS, passiveSet, FREE_PER_LV, BASE_STATS, canTake, autoTake, learned, growthStats, freeAlloc, freeIsAuto, ENEMY_TREES, SKILL, EFFECTS, COND_TEXT, baseOf, tamedOf, SLOTS, OLD_SLOT, withAtt, fighterPower, REC_MODES, REC_SCOPES, recommend, isBItem } from "./game.js";
import { awayOf } from "./lounge-game.js";   // 出かけて いる 子（ペットの 派遣・個人ロッカーの 派遣。2026-12-01）

export const RESET_PRICE = (lv) => lv * 100;   // 2 回目からの 振り直し・職業を かえる クレジット（前は 玉。2026-10-28 の 決め「振り直し Lv×100 を 同じ 数の クレジット」）
export const STYLES = ["attack", "defense", "balance", "mp"];   // オートの 作戦：こうげき重視・防御重視・バランス・MP を大事に
const SP_OF = Object.fromEntries(SHAPE.map((n) => [n.id, n.sp]));
const SLOT_KEYS = Object.keys(SLOTS);   // 9 枠
const NUM_COND = new Set(["hpBelow", "hpAbove", "mpAtLeast", "mpBelow", "foeHpBelow", "foeHpAbove", "foeMpBelow", "foeDebuffs", "every", "after", "selfBuffs", "selfBuffsBelow", "selfDebuffs", "selfDebuffsBelow", "foeBuffs", "foeBuffsBelow", "foeDebuffsBelow"]);
// [何か, 数] の 条件（カウント・効果の 量・効果の 残りターン。2026-11-27 鹿さんの カード）。数は 1〜100 万（PAIR_MAX）
// 数の 上は 100 万（上限は 作らない。へんな 値だけ はじく。2026-11-27 鹿さんの カード「上を なくし ±10 も」）
const PAIR_MAX = 1e6;
const PAIR_COND = { cntAtLeast: "count", cntBelow: "count", foeCntAtLeast: "count", foeCntBelow: "count", selfAmtAtLeast: "amt", selfAmtBelow: "amt", foeAmtAtLeast: "amt", foeAmtBelow: "amt", selfTurnsAtLeast: "turn", selfTurnsBelow: "turn", foeTurnsAtLeast: "turn", foeTurnsBelow: "turn" };
const FX_COND = new Set(["foeHas", "foeNotHas", "selfHas", "selfNotHas"]);
const has = (m, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(m, k);

export const spTotal = (lv) => SP_PER_LV * (lv - 1);
export const spUsed = (pet) => Object.values(pet.taken || {}).reduce((a, ids) => a + ids.reduce((b, id) => b + SP_OF[id], 0), 0);
export const freeTotal = (lv) => FREE_PER_LV * (lv - 1);
export const onTrip = (rec, uid) => awayOf(rec, uid);   // ペットの 派遣でも 個人ロッカーの 派遣でも（2026-12-01）

// 前の 記録に ない 物を 足す（前は いつも お手本どおりの 自動だった ので、職業ツリーに 自動で 取った ことに する）
export function ensurePet(pet) {
  if (PETS[pet.species]) { pet.qid = pet.species; pet.species = PETS[pet.species].sp; }   // 前は 診断の 子の 名前（nemu など）を 種類に して いた
  pet.subs ||= []; pet.grow ||= { auto: true, branch: {} }; pet.equip ||= {}; pet.reset ||= { day: 0, n: 0 };
  if (pet.free === undefined) pet.free = null;
  if (pet.gambits === undefined) pet.gambits = null;
  if (pet.passives === undefined) pet.passives = null;   // セットした パッシブ（null は 覚えた 順に 8 つ）
  if (pet.style === undefined) pet.style = null;
  if (pet.carry === undefined) pet.carry = null;
  if (!pet.taken) { pet.taken = {}; if (pet.type) pet.taken[pet.type] = [...autoTake(spTotal(pet.lv), pet.grow.branch).taken]; }
  return pet;
}
// 自動：職業ツリーを お手本の 順（分岐は grow.branch）に、のこりの SP で 取れるだけ 取る（取れない 所は とばす・SP が 足りなく なったら やめる）
export function autoFill(pet) {
  if (!pet.type) return;
  const t = new Set(pet.taken[pet.type] || []); let left = spTotal(pet.lv) - spUsed(pet);
  for (const id of autoTake(1e9, pet.grow.branch).taken) {
    if (t.has(id) || !canTake(t, id)) continue;
    if (SP_OF[id] > left) break;
    t.add(id); left -= SP_OF[id];
  }
  pet.taken[pet.type] = [...t];
}
// 前の 枠（hand ＝ おまけ）に 付けて いた 物を うつす：ふつうは 武器、ランタン（オフハンドの ミシック）は オフハンド
export function moveOldSlots(x, rec) {
  for (const [old, to] of Object.entries(OLD_SLOT)) {
    const u = x.equip && x.equip[old]; if (!u) continue;
    const e = rec.own.equip.find((y) => y.uid === u), kind = e && baseOf(e.base) && baseOf(e.base).slot, slot = kind === "off" ? "off" : to;
    if (e && !x.equip[slot]) x.equip[slot] = u;
    delete x.equip[old];
  }
}
const equippedOf = (x, rec) => SLOT_KEYS.map((s) => x.equip && x.equip[s]).filter(Boolean).map((u) => rec.own.equip.find((e) => e.uid === u)).filter(Boolean).map((e) => withAtt(e, rec.own.att));   // 武器の アタッチメントも 入れる
// 付けて いる 装備（ペットと なかま ぜんぶ）
export const equippedUids = (rec) => new Set([...rec.pets, ...rec.tamed].flatMap((x) => SLOT_KEYS.map((s) => x.equip && x.equip[s]).filter(Boolean)));

// 戦う ときの ペット（battle-sim.js の 形。お手本の ままなら builds.js の petAt と 同じに なる）
export function fighterOf(pet, rec) {
  ensurePet(pet);
  const trees = [pet.type, ...pet.subs], stats = growthStats(pet.type, pet.lv, freeAlloc(pet.type, pet.lv, pet.free, freeIsAuto(pet)), pet.species), skills = [], passives = [];
  let keywords = 0;
  for (const id of trees) {
    const L = learned(id, new Set(pet.taken[id] || []), pet.seed);
    for (const [k, v] of Object.entries(L.stats)) stats[k] += v;
    skills.push(...L.skills); passives.push(...L.passives); keywords += L.keywords;
  }
  for (const k in stats) stats[k] = Math.round(stats[k]);
  if (pet.carry && !skills.includes(pet.carry)) skills.push(pet.carry);   // 前の 職業から 持ちこした 技
  const can = (g) => skills.includes(g.do) || (SKILL[g.do] && SKILL[g.do].type === null);
  const fromSubs = pet.subs.flatMap((id) => { const t = ENEMY_TREES[id] || ELITE_TREES[id]; return t ? (t.petPlan || t.plan).filter((g) => g.if[0] !== "always" && skills.includes(g.do)) : []; });
  const gambits = (pet.gambits || [...fromSubs, ...PLANS[pet.type].gambits]).filter(can).slice(0, gambitSlots(pet.lv, keywords));
  const used = [...new Set(gambits.map((g) => g.do).filter((id) => skills.includes(id)))], set = [...used, ...skills.filter((s) => !used.includes(s))].slice(0, SET_SLOTS);
  return { type: pet.type, lv: pet.lv, stats, set, passives: passiveSet(passives, pet.passives), gambits, auto: pet.style || PLANS[pet.type].auto || "balance", trees, name: pet.name, species: pet.species, equip: rec ? equippedOf(pet, rec) : [], detail: detailOf(pet) };
}
// 戦う ときの なかま（捕まえた 敵の タイプの 伸び方 ＋ 自分の ツリー。装備も 付く）
// 栄養の 詳細ステータス（%）。戦いの 計算（battle-sim.js の withEquip）が 装備の OP と 同じ 入れ物に 入れる
const detailOf = (x) => (detailOpen() ? detailPct(nutOf(x)) : {});
export const mateOf = (c, rec) => ({ ...tamedOf(c, c.lv, rec ? equippedOf(c, rec) : []), owner: "", detail: detailOf(c) });

// ---------- やること ----------
const petOf = (rec) => { const p = rec.pets[0]; if (p) ensurePet(p); return p; };
export function petTake(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  if (!(b.tree === pet.type || pet.subs.includes(b.tree))) return { ok: false, why: "その ツリーは 付けて いない" };
  if (!has(SP_OF, b.node)) return { ok: false, why: "知らない ノード" };
  const t = new Set(pet.taken[b.tree] || []);
  if (!canTake(t, b.node)) return { ok: false, why: t.has(b.node) ? "もう 取った" : "まだ 取れない（前の ノードか、分岐の 反対側）" };
  if (spUsed(pet) + SP_OF[b.node] > spTotal(pet.lv)) return { ok: false, why: "SP が 足りない" };
  t.add(b.node); pet.taken[b.tree] = [...t];
  return { ok: true, sp: spTotal(pet.lv) - spUsed(pet) };
}
// 自動に する／しない・分岐を えらぶ（自動なら すぐ 取る）
export function petGrow(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  const side = (v) => (v === "R" ? "R" : "L");
  pet.grow = { auto: !!b.auto, branch: { 1: side(b.branch && b.branch[1]), 2: side(b.branch && b.branch[2]) } };
  if (pet.grow.auto) autoFill(pet);
  return { ok: true };
}
// サブツリー（研究した 敵の ツリー）を 付ける・はずす。はずした ツリーの SP は もどる
// クローラーの 精鋭の ツリー：解析 100%（その 精鋭の 解析コード CODE_NEED こ）で サブの 枠に 付けられる（2026-11-13 鹿さんの カード「③ 精鋭の ツリー」。決め「コードだけで サブツリーに できる（ペット みんな）」）
// 解析の 数は 門番が 数えた rec.crawl.cc（精鋭の 名前 → 数。lounge-crawl.js。ブラウザの save.codes は 使わない）
export const eliteOpen = (rec, id) => has(ELITE_TREES, id) && ((((rec.crawl || {}).cc) || {})[ELITE_TREES[id].enemy] || 0) >= CODE_NEED;
export const eliteSubs = (rec) => Object.keys(ELITE_TREES).filter((id) => eliteOpen(rec, id));
// 開いて いない 精鋭の サブは 外す（その SP は もどる）。記録を 読む たびに（viewer の load）。2026-11-13：門番で 数える 前に 付けた 物を 外す
export function eliteTidy(rec) {
  let n = 0;
  for (const p of rec.pets || []) {
    const shut = (p.subs || []).filter((id) => has(ELITE_TREES, id) && !eliteOpen(rec, id));
    if (!shut.length) continue;
    for (const id of shut) if (p.taken) delete p.taken[id];
    p.subs = p.subs.filter((id) => !shut.includes(id)); n += shut.length;
  }
  return n > 0;   // 外した 物が あれば true（init で しまう）
}
export function petSub(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  const i = Number.isInteger(b.slot) && b.slot >= 0 && b.slot < TREE_SLOTS - 1 ? b.slot : -1;
  if (i < 0) return { ok: false, why: "枠を えらんで" };
  if (b.tree != null && !((rec.lab.includes(b.tree) && has(ENEMY_TREES, b.tree) && !has(ELITE_TREES, b.tree)) || eliteOpen(rec, b.tree))) return { ok: false, why: has(ELITE_TREES, b.tree) ? "クローラーで 解析 100% に した 精鋭の ツリーだけ 付けられる" : "研究した ツリーだけ 付けられる" };
  if (b.tree != null && pet.subs.includes(b.tree)) return { ok: false, why: "もう 付けて いる" };
  const subs = [...pet.subs], old = subs[i];
  if (old) delete pet.taken[old];
  if (b.tree == null) subs.splice(i, 1); else subs[i] = b.tree;
  pet.subs = subs.filter(Boolean);
  return { ok: true };
}
// 手で 振る ステータス（ふやすだけ。へらすのは 振り直しで）
export function petStat(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  // 自動・手動の 切りかえ（手で 振った 分は どちらでも 消えない。へらすのは 振り直しだけ）
  if (typeof b.auto === "boolean") {
    if (b.auto) { if (pet.free != null) pet.freeAuto = true; }
    else { if (pet.free == null) pet.free = {}; pet.freeAuto = false; }
    return { ok: true };
  }
  const f = b.free && typeof b.free === "object" ? b.free : null, old = pet.free || {};
  if (!f || !Object.keys(f).every((k) => has(BASE_STATS, k) && Number.isInteger(f[k]) && f[k] >= (old[k] || 0))) return { ok: false, why: "ふやす ことだけ できる（へらすのは 振り直し）" };
  const all = { ...old, ...f };   // 送られなかった ステータスも 前の まま 数える（少しずつ 送って 上限を こえない ように）
  if (Object.values(all).reduce((a, v) => a + v, 0) > freeTotal(pet.lv)) return { ok: false, why: "ポイントが 足りない" };
  pet.free = Object.fromEntries(Object.entries(all).filter(([, v]) => v > 0));
  return { ok: true };
}
// ガンビット（null で お手本に もどす）。条件は battle-sim.js の COND、行動は 覚えた 技・こうげき・ぼうぎょ・戦いの アイテム
export function petGambits(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  if (b.list === null) { pet.gambits = null; return { ok: true }; }
  const f = fighterOf(pet, rec), skills = new Set([...f.set, ...learnedAll(pet)]), max = gambitSlots(pet.lv, keywordsOf(pet));
  if (!Array.isArray(b.list) || b.list.length > max) return { ok: false, why: `ガンビットは ${max} こまで` };
  const out = [];
  for (const g of b.list) {
    const c = g && Array.isArray(g.if) ? g.if[0] : "", v = g && Array.isArray(g.if) ? g.if[1] : undefined;
    if (!has(COND_TEXT, c)) return { ok: false, why: "知らない 条件" };
    const pairOk = (k, x) => Array.isArray(x) && x.length === 2 && Number.isInteger(x[1]) && x[1] >= 1 && x[1] <= PAIR_MAX && (PAIR_COND[k] === "count" ? has(COUNTS, x[0]) : has(EFFECTS, x[0]) && !EFFECTS[x[0]].unused && (PAIR_COND[k] === "amt" ? ["stack", "value"].includes(EFFECTS[x[0]].dur) : EFFECTS[x[0]].dur === "turn" || EFFECTS[x[0]].base != null || !!EFFECTS[x[0]].stat));   // 残りターン：ターンで 効く・持続の ある 量の 効果・能力の 上下   // [カウントか 効果, 1〜100 万]
    if (PAIR_COND[c] ? !pairOk(c, v) : NUM_COND.has(c) ? !(Number.isInteger(v) && v >= 1 && v <= 100) : FX_COND.has(c) ? !has(EFFECTS, v) : v !== undefined) return { ok: false, why: "条件の 数が ちがう" };
    if (!(skills.has(g.do) || g.do === "kogeki" || g.do === "bougyo" || isBItem(g.do))) return { ok: false, why: "覚えて いない 技" };   // 戦いの アイテムも（2026-10-31）
    const opts = SKILL[g.do]?.choose;   // 技の 中で えらぶ 物（肥料を もらう など）：その 技に ある 物だけ
    if (g.opt !== undefined && !(opts && typeof g.opt === "string" && opts.some((o) => o.key === g.opt))) return { ok: false, why: "えらぶ 物が ちがう" };
    out.push({ if: v === undefined ? [c] : c === "cntAtLeast" ? [c, [v[0], v[1]]] : [c, v], do: g.do, ...(g.opt !== undefined ? { opt: g.opt } : {}), ...(g.on === false ? { on: false } : {}) });
  }
  pet.gambits = out;
  return { ok: true };
}
export function petStyle(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  if (b.style !== null && !STYLES.includes(b.style)) return { ok: false, why: "作戦を えらんで" };
  pet.style = b.style;
  return { ok: true };
}
// 覚えて いる パッシブ（職業ツリー ＋ サブツリー）
const passivesAll = (pet) => [pet.type, ...pet.subs].flatMap((id) => learned(id, new Set(pet.taken[id] || []), pet.seed).passives);
// パッシブの セット：メインと サブツリーを 合わせて 8 つまで（2026-11-05 鹿さんの 決め）。list：覚えた パッシブの id、null で 覚えた 順に もどす
export function petPassives(rec, b) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  if (b.list === null) { pet.passives = null; return { ok: true }; }
  if (!Array.isArray(b.list) || b.list.length > PASSIVE_SLOTS) return { ok: false, why: `パッシブは ${PASSIVE_SLOTS} こまで` };
  const all = new Set(passivesAll(pet));
  if (new Set(b.list).size !== b.list.length || !b.list.every((id) => typeof id === "string" && all.has(id))) return { ok: false, why: "覚えて いない パッシブ" };
  pet.passives = [...b.list];
  return { ok: true };
}
function learnedAll(pet) { return [pet.type, ...pet.subs].flatMap((id) => learned(id, new Set(pet.taken[id] || []), pet.seed).skills).concat(pet.carry ? [pet.carry] : []); }
function keywordsOf(pet) { return [pet.type, ...pet.subs].reduce((a, id) => a + learned(id, new Set(pet.taken[id] || []), pet.seed).keywords, 0); }

// 装備を 付ける・はずす（ペットは who を 省く、なかまは who に その 子の uid）
export function equipSet(rec, b) {
  const x = b.who ? rec.tamed.find((c) => c.uid === b.who) : petOf(rec);
  if (!x) return { ok: false, why: "その 子は いない" };
  x.equip ||= {};
  if (!has(SLOTS, b.slot)) return { ok: false, why: "枠を えらんで" };
  if (b.uid == null) { delete x.equip[b.slot]; return { ok: true }; }
  const e = rec.own.equip.find((y) => y.uid === b.uid), base = e && baseOf(e.base);
  if (!e || !base) return { ok: false, why: "その 装備は ない" };
  if (base.slot !== SLOTS[b.slot].kind) return { ok: false, why: "その 枠には 付けられない" };
  const mine = Object.keys(x.equip).find((s) => x.equip[s] === e.uid);   // 同じ 子の ほかの 枠（アクセサリー 1 → 2 など）からは うつす
  if (equippedUids(rec).has(e.uid) && !mine) return { ok: false, why: "ほかの 子が 付けて いる" };
  if (base.unique) {   // ほかの 枠に 付けて いる ユニーク（入れかえる 枠の 物は 数えない）
    const n = Object.entries(x.equip).filter(([s, u]) => s !== b.slot && u !== e.uid).map(([, u]) => rec.own.equip.find((y) => y.uid === u)).filter((y) => y && (baseOf(y.base) || {}).unique).length;
    if (n >= UNIQUE_MAX) return { ok: false, why: `ユニーク装備は 1 匹に ${UNIQUE_MAX} つまで` };
  }
  if (mine) delete x.equip[mine];
  x.equip[b.slot] = e.uid;
  return { ok: true };
}

// ---------- おすすめ装備（鹿さんの頼み、2026-10-25。えらび方は recommend.js）----------
// mode：job（職業に 合う）・power（強さ）・weak（弱点を 補う）。scope：one（who の 子だけ）・party（ペット → パーティの なかまの 順）
// ほかの 子が 付けて いる 物も 外して 使う（出かけて いる 子の 物も。つぎの 派遣から かわる）。画面と 同じ 計算を ここで しなおして 付ける
const powerNow = (x, rec) => fighterPower(x === rec.pets[0] ? fighterOf(x, rec) : mateOf(x, rec));
export function equipBest(rec, b) {
  if (!REC_MODES.some(([k]) => k === b.mode) || !REC_SCOPES.some(([k]) => k === b.scope)) return { ok: false, why: "えらび方を えらんで" };
  const pet = petOf(rec); if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  const one = b.scope === "one" ? (b.who && b.who !== "pet" ? rec.tamed.find((c) => c.uid === b.who) : pet) : null;
  if (b.scope === "one" && !one) return { ok: false, why: "その 子は いない" };
  const targets = one ? [one] : [pet, ...(rec.party || []).map((u) => rec.tamed.find((c) => c.uid === u)).filter(Boolean)];
  const all = [pet, ...rec.tamed], whoOf = (x) => (x === pet ? "pet" : x.uid);
  const chars = targets.map((x) => ({ who: whoOf(x), type: x.type, stats: (x === pet ? fighterOf(pet, null) : tamedOf(x, x.lv)).stats, equip: { ...(x.equip || {}) } }));
  const before = targets.map((x) => powerNow(x, rec)), plan = recommend(chars, rec.own.equip.map((e) => withAtt(e, rec.own.att)), b.mode);
  const take = new Set(plan.flatMap((p) => Object.values(p.set).filter(Boolean)));
  let n = 0, took = 0;
  for (const x of all) if (!targets.includes(x)) for (const s of SLOT_KEYS) if (x.equip && take.has(x.equip[s])) { delete x.equip[s]; took++; }   // ほかの 子から 外す
  for (const p of plan) {
    const x = targets.find((t) => whoOf(t) === p.who); x.equip ||= {};
    for (const s of SLOT_KEYS) { if ((x.equip[s] || null) !== p.set[s]) n++; if (p.set[s]) x.equip[s] = p.set[s]; else delete x.equip[s]; }
  }
  return { ok: true, n, took, power: targets.map((x, i) => ({ who: whoOf(x), name: x.name, before: before[i], after: powerNow(x, rec) })) };
}

// ---------- 振り直し・職業を かえる（1 日 1 回 無料。2 回目から 玉。お金の 計画） ----------
// 振り直し：ツリーの ノードと 手で 振った ステータスを ぜんぶ もどす（自動なら すぐ 取りなおす）
// 職業を かえる：前の 職業ツリーを はずし、前の 職業の 覚えた 技から 1 つ（carry）だけ 持ちこす
export function respecPlan(rec, b, day) {
  const pet = petOf(rec);
  if (!pet || !pet.type) return { ok: false, why: "さきに 職業を えらんで" };
  let job = null;
  if (b.a === "pet.rejob") {
    if (!has(PLANS, b.type) || b.type === pet.type) return { ok: false, why: "かえる 職業を えらんで" };
    const mine = learned(pet.type, new Set(pet.taken[pet.type] || []), pet.seed).skills;
    if (b.carry != null && !mine.includes(b.carry)) return { ok: false, why: "持ちこせるのは 覚えた 技だけ" };
    job = [b.type, b.carry == null ? null : b.carry];
  }
  const free = pet.reset.day !== day || pet.reset.n < 1, price = free ? 0 : RESET_PRICE(pet.lv);
  if (price > (rec.credits || 0)) return { ok: false, why: `クレジットが 足りない：あと ${(price - (rec.credits || 0)).toLocaleString("ja-JP")}` };
  return { costs: [], why: (job ? "rejob:" : "respec:") + pet.uid,
    take: () => { if (pet.reset.day !== day) pet.reset = { day, n: 0 }; pet.reset.n++; rec.credits -= price; sale(rec, "MLV", price); },   // 振り直しの 代金は メルヴィル製薬（株）
    grant: { petRespec: [pet.uid, job] }, refund: { petUnreset: [pet.uid, day], ...(price ? { credits: price } : {}) }, info: { free, ...(price ? { credits: price } : {}) } };
}
// 渡す（lounge-game.js の give から 呼ぶ）
export function givePet(rec, g) {
  if (g.petRespec) {
    const pet = rec.pets.find((p) => p.uid === g.petRespec[0]); if (!pet) return;
    ensurePet(pet);
    const job = g.petRespec[1];
    if (job) { delete pet.taken[pet.type]; pet.type = job[0]; pet.carry = job[1]; pet.gambits = null; pet.passives = null; }
    pet.taken = { [pet.type]: [] }; pet.subs.forEach((s) => (pet.taken[s] = [])); pet.free = freeIsAuto(pet) ? null : {};   // 手動の ままなら ポイントが もどって 振りなおせる
    if (pet.grow.auto) autoFill(pet);
  }
  if (g.petUnreset) { const pet = rec.pets.find((p) => p.uid === g.petUnreset[0]); if (pet && pet.reset.day === g.petUnreset[1]) pet.reset.n = Math.max(0, pet.reset.n - 1); }
}
