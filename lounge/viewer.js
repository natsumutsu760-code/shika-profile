// プライベートラウンジ：1 人 1 つの 記録の 箱（Durable Object「Viewer」。idFromName("v:" + Twitch の id)）
// 作りは docs/mono-link-lounge-server.md。2 だんかい目：記録を 作る・見る・部屋の 置き方を しまう。3 だんかい目：玉と アメジストの 帳簿・家具の お店
// 4 だんかい目：ペット（1 匹目・職業・Lv）・派遣・隠れ家の 施設・作業台・あずかり箱（計算は lounge-game.js）
// 記録を かえる 仕事（/init・/act・/acked）は 1 つずつ 順番に 動かす（this.run）。配信の 画面へ きく あいだ（さいごは 5 秒）に
// ほかの 頼みが 入ると、同じ 人が すばやく 2 回 押した とき 2 重に 使えて しまうので
// 派遣の 計算は 出かけた あと アラームで 戦い 1 回ずつ（Cloudflare の 無料の プランは 1 回 10 ミリ秒まで）。とちゅうは「sim」に しまう
import { cleanRoom, STARTER_OWN, STARTER_ROOM, N, SALE_IDS, priceOn, jstDay, pullId, GACHA_COST } from "./lounge-rules.js";
import { locked, lockedAct, lockWhy, lockKind, bzLocked, BZ_WHY, stockLocked, STOCK_WHY, auLocked, AU_WHY } from "./lounge-lock.js";   // 大工事の あいだの ロック
import { emptyLedger, balanceOf, trimSent, toObs, settle } from "./ledger.js";
import { buyPlan, sellAct, boxSell, tradeAct, taskDone, useItem, deeplinkView, actEvents, dlVisit, bump } from "./lounge-trade.js";
import { facMigrate, facDue, facStart, facPut, facRush, facFuel, facScaffold, facKnob, facView } from "./lounge-facility.js";   // 施設の 建設と つまみ（施設の 作り直し、2026-11-03）
import { crawlSave, crawlView, bandOf } from "./lounge-crawl.js";   // クローラーの 進み（M-018。2026-11-05）
import { tdAct, tdView, tdRevivePlan, tdBoardPlan } from "./lounge-td.js";   // 集合住宅（2026-11-15 鹿さんの カード「集合住宅を 門番に つなぐ」）
import { tdhAct, tdhInbox } from "./lounge-tdhelp.js";   // 集合住宅の 助けを よぶ 掲示板（Market。2026-11-16）
import { orderSign, orderView } from "./lounge-order.js";   // 島 3 の 夜の 招待（誓約書に サイン → クローラーと ボーダーゾーンが 開く。2026-11-11）
import { essExtract, essMake, essSell, essView } from "./lounge-essence.js";   // モンスターの エッセンス（抽出・つくる・売る。2026-11-11）
import { reqPostPlan, takeFor, items } from "./lounge-req.js";
import { petTake, petGrow, petSub, petStat, petGambits, petPassives, petStyle, equipSet, equipBest, respecPlan, fighterOf, spTotal, spUsed, freeTotal, RESET_PRICE, eliteSubs, eliteTidy } from "./lounge-pet.js";   // eliteSubs：クローラーで 解析 100% の 精鋭の サブツリー（2026-11-13 M-031。帯の 補正 bandOf は lounge-crawl.js）
import { freeIsAuto } from "./trees.js";   // 手で 振る ポイントが 自動か
import "./warm.js";   // 派遣の 計算を 温めて おく（はじめの 1 回が おそく ならない ように）
import { relayEntry, mythicNote } from "./lounge-relay.js";   // 配信の 中継（鹿物語の ランキングの 窓）に あずける 派遣の 材料
import { swapPlan, cashDo } from "./lounge-money.js";   // 両替（玉・クレジット・アメジスト）
import { coreTake, coreSet } from "./lounge-core.js";   // ブランクコア（OP を 抜く・付ける）
import { devPlan, uniquePlan, sphereLook, sphereLookAll, sphereSet, drawOp } from "./lounge-equip.js";   // 装備開発・スフィア（2026-11-04）
import { tameFuse, tameSp } from "./lounge-fuse.js";   // モンスターの 配合・なかまの スキルポイント
import { wsMake, wsAtt, wsProc, attSet, attOff, attDrop, smeltPut, smeltTake, smeltStop, smeltCoal } from "./lounge-workshop.js";
import { sawPut, sawTake, sawStop } from "./lounge-sawmill.js";   // 製材所（2026-11-11）   // 工房（道具・アタッチメント・精錬）
import { bankPut, bankTake, bankInt, drnBuy, ldnBuy, clrGive, deskView } from "./lounge-company.js";   // 会社の 窓口（預金・鉱石の 店。2026-11-11）
import { loanTick, loanBorrow, loanRepay, loanView } from "./lounge-loan.js";   // セレナ信託の 借り入れ（2026-12-03。利子は 開いた ときに 追いつく）
import { linkSign, linkWin, fightBonus, linkView } from "./lounge-link.js";   // LINKERS の 格付けと 契約（2026-11-11）
import { fxOf } from "./lounge-furn.js";   // 家具：格付けの 点（壁の大型モニター など）
import { mineSet, mineCollect, mineUse, mineLeave, mineView } from "./lounge-mine.js";   // 坑道（前の 隠れ家の 畑は 2026-11-03 に 消して 新しい 農園に まとめた）
import { farmvPlant, farmvHarvest, farmvHarvestAll, farmvPreset, farmvPlantPreset, farmvSpr, farmvSoil, farmvGrow, farmvSkin, farmvView } from "./lounge-farmv.js";   // 新しい 農園（3D の 畑。鹿さんの 決め 2026-11-03）
import { nutCraft, nutFeed, nutDetox, nutBreak } from "./lounge-nutrition.js";   // 詳細ステータス・栄養
import { statPut } from "./lounge-stats.js";   // 記録の まとめ（OBS の コスメの 条件。かわった ときだけ Lounge へ）
import { ensure, give, insDue, FURN_MAX, petFirst, petJob, petUnlockPlan, petSwitch, tripStart, tripCalc, tripDone, invadeRelay, tripCollect, payWaiting, tripView, craftPlan, synthPlan, boxTake, dropOld, stashCap, tameFeedPlan, tameJoin, tameBack, researchPlan, extractPlan, snackCraft, autoSellSet, equipCap, loopNew, loopSet, loopSeen, loopAfter, loopStep, equipScrap } from "./lounge-game.js";
import { DUEL } from "./game.js";   // モンスターの 闘技場の 残り 回数（ペットと 同じ 表。2026-11-23）
import { lkStart, lkDone, lkCollect, lkLoopStep, lkLoopSet, lkLoopSeen, lkSlots, lkWake, lkView } from "./lounge-locker.js";   // 個人ロッカー：なかまだけの 派遣（2026-12-01。枠ごとの 計算は storage の "lsim:枠"）
import { arenaFighter, ensureArena, duelCheck, duelDone, arenaMine, encReady, encPick, encDone, arenaMon, ensureArenaM, monRep, monList, mDuelCheck, selfTour, ensureArenaT, arenaTeam, monTeam, tDuelCheck, tDuelDone, selfTeamTour } from "./lounge-arena.js";   // 闘技場・派遣先の 戦い
import { hidden } from "./lounge-gate.js";
import { bzStart, bzRecall, bzCollect, bzAppraise, bzSell, bzDone, bzMe, bzRosterEntry, bzMeetReady, bzMeetAsk, bzMeetIn, bzMeetDone } from "./lounge-border.js";   // ボーダーゾーン（2026-11-05 作りはじめ）
import { bzReqView, bzReqDo, bzReqOpen } from "./lounge-bzreq.js";   // サンプルの 依頼（グループと 会社。2026-11-27）
import { ecoView, ecoRecycle, ecoBuy } from "./lounge-eco.js";   // リサイクルと エコポイント（2026-11-27）
import { movePlan, roomType } from "./lounge-move.js";   // 引越し（2026-11-27）
import { layoutCells } from "./move.js";   // 部屋ごとの 間取りの 置ける マス（2026-11-27）
import { bzStep, BZ_MEET, BZ_AREAS } from "./border.js";   // BZ_MEET：ばったりの 見回り（2026-11-16）
import { stockAct, stockFlush, sale, refundSale } from "./lounge-stock.js";
import { auAct, auSettle, auAudit } from "./lounge-auction.js";   // 競り（ガラク）・フリマ（アンビル・ピーコ）：Market の 競り場へ   // 株（トークン）：売り買い・売り上げを 取引所（Market）へ
import { resetOld, resetDue, RESET_GEN } from "./lounge-reset.js";
import { prizeView, prizePlan } from "./lounge-prize.js";   // パチンコの 景品（シーズンラインナップ。鹿さんの 決め 2026-11-03）   // 大工事の あとの リセット（鹿さんの 決め 2026-11-03）

const OPS_KEEP = 200;            // おぼえて おく op（2 回 来たら 1 回目の 答えを 返す）
const RATE = { n: 5, ms: 1000 }; // 1 人 1 秒に 5 回まで
const BZ_HOLD_MS = 60 * 1000;     // ボーダーゾーンの ばったり：相手の Viewer を 呼ぶ あいだの 予約（ふつうは すぐ とける。Viewer が 止まった ときの ための 期限）
const BZ_BUSY = "ほかの プレイヤーと 出会って いる ところ：少し 待って";
const LABEL = { balls: "玉", res: "アメジスト" };
// オーバーレイが 景品の コスメを 渡せなかった わけ（obs-ledger.js の canGive の why）
const GIVE_WHY = { gone: "お店の 品物が 入れ替わりました", price: "値段が 合いませんでした", own: "その コスメは もう 持って いる", max: "その コスメは もう Ⅲ まで 進化して いる", give: "配信の 画面が 景品を 渡せませんでした" };
export const MONEY = /^(room\.move$|shop\.|hideout\.up$|bench\.|trip\.collect$|trip\.start$|lk\.collect$|lk\.start$|tame\.feed$|tame\.research$|tame\.extract$|trader\.|task\.|req\.|pet\.respec$|pet\.rejob$|pet\.unlock$|td\.revive$|td\.board$|money\.|arena\.duel$|arena\.mduel$|arena\.tduel$|prize\.)/;   // 玉か アメジストが うごく やること（答えに いまの 数を つける）
// 画面へ 送る 持ち物：鑑定して いない スフィアは 中身（OP・★）を 送らない（ガラクの 鑑定で 見える）
const ownView = (own) => (own && Array.isArray(own.spheres) && own.spheres.some((x) => !x.known) ? { ...own, spheres: own.spheres.map((x) => (x.known ? x : { uid: x.uid, did: x.did, known: false })) } : own);
const PLANS = {
  "bench.craft": (rec, b) => craftPlan(rec, b, rand),
  "bench.synth": (rec, b) => synthPlan(rec, b, rand),
  "bench.dev": (rec, b) => devPlan(rec, b, rand),   // 装備開発（敵の 結晶で 作る。lounge-equip.js）
  "bench.unique": (rec, b) => uniquePlan(rec, b, rand),   // ユニーク装備を 作る（ボスの 素材 ＋ かくし通路の 素材。lounge-equip.js）
  "tame.feed": (rec, b) => tameFeedPlan(rec, b, rec.ledger.unknown),
  "tame.research": (rec, b) => researchPlan(rec, b, rec.ledger.unknown),
  "tame.extract": (rec, b) => extractPlan(rec, b, rec.ledger.unknown),   // 進化した スキルを 取り出す（なかまと おわかれ）
  "trader.buy": (rec, b) => buyPlan(rec, b, jstDay(), rand),
  "money.swap": (rec, b) => swapPlan(rec, b),
  "td.revive": (rec, b) => tdRevivePlan(rec, b),   // 集合住宅：殺された 持って いる 子の 復活（アメジスト・ランク）
  "td.board": (rec) => tdBoardPlan(rec),           // 集合住宅：入居希望の 掲示板を すぐ かえる（アメジスト 1）
  "pet.respec": (rec, b) => respecPlan(rec, b, jstDay()),
  "pet.rejob": (rec, b) => respecPlan(rec, b, jstDay()),
  "pet.unlock": (rec, b) => petUnlockPlan(rec, b, rec.ledger.unknown, rand),   // 2 匹目は 無料（計画を 作らずに その場で むかえる）、3 匹目から アメジスト
  "room.move": (rec, b) => movePlan(rec, b),   // プライベートラウンジの 引越し（アメジストは 帳簿・エコポイントは その場で。2026-11-27）
  "req.post": (rec, b, env) => reqPostPlan(rec, b, String((env && env.NG_WORDS) || "").split(",").map((w) => w.trim()).filter(Boolean)),   // 門番だけが 持つ NG ことば
};
const res = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;   // くじは 門番の 乱数

export class Viewer {
  constructor(state, env) { this.state = state; this.env = env; this.hits = []; this.q = Promise.resolve(); }

  run(fn) { const p = this.q.then(fn); this.q = p.catch(() => {}); return p; }
  async load() {
    const rec = (await this.state.storage.get("rec")) || null;
    if (rec) {
      rec.ledger ||= emptyLedger();
      // 大工事の あとの リセット（lounge-reset.js）：消す 前に 記録を まるごと 写す（bak:reset番号。いちど 写したら 上書きしない＝リセット前の 形を 残す）
      if (resetDue(rec)) { const k = "bak:reset" + RESET_GEN; if (!(await this.state.storage.get(k))) await this.state.storage.put(k, { at: Date.now(), rec: JSON.parse(JSON.stringify(rec)) }); resetOld(rec); await this.save(rec); }
      ensure(rec); this.tidied = eliteTidy(rec);   // 開いて いない 精鋭の サブを 外す（解析は 門番が 数える。2026-11-13）。外したら init で しまう
    }
    return rec;
  }
  async save(rec) { await this.state.storage.put("rec", rec); await statPut(this, rec); }
  lounge() { return this.env.LOUNGE.get(this.env.LOUNGE.idFromName("lounge")); }
  // 配信の 中継：出かけた 派遣を Lounge に あずける（put）・本当の 帰る 時間（end）・うけとった（del）。つながらなくても 派遣は そのまま
  async bzRoster(kind, body) { try { await this.lounge().fetch("https://lounge/bz-" + kind, { method: "POST", body: JSON.stringify(body) }); } catch (e) {} }   // ボーダーゾーンの 出撃中の 名簿（ばったり）
  async relay(kind, body) { try { await this.lounge().fetch("https://lounge/relay-" + kind, { method: "POST", body: JSON.stringify(body) }); } catch (e) {} }
  // ミシックの お知らせ（うけとった とき。入れない 人の 分は 出さない）：配信の チャット・MONO LINK の コメント欄（lounge-relay.js）
  async mythic(rec, t) { const n = mythicNote(rec, t); if (n && !hidden(await this.env.DB.get("gate", "json"), rec.id)) await this.relay("mythic", n); }
  // 帳簿の op（OBS が 2 回 足さない ための 番号）は 門番が 作る。ブラウザの op は 使わない
  //   ブラウザの op を 使うと、ほかの 人の op を まねたり、古い op を 送りなおしたり して、払わずに 品を もらえて しまう
  nextLop(rec) { rec.lgN = (rec.lgN || 0) + 1; return rec.id + ":" + rec.at.toString(36) + ":" + rec.lgN; }

  // はじめての 人は ここで 記録を 作る。名前は 来る たびに 新しく する（前の 名前は names に 残す）
  async init(who) {
    const had = await this.load(), now = Date.now();
    const rec = had || { v: 1, id: who.id, login: who.login, name: who.login, nameAt: 0, names: [], at: now, resetGen: RESET_GEN,
      room: { size: N, light: "day", items: STARTER_ROOM.map((x) => ({ ...x })) }, own: { furniture: { ...STARTER_OWN } }, ops: [], ledger: emptyLedger() };
    let changed = !had || !!this.tidied;
    if (who.login && who.login !== rec.login) { rec.login = who.login; changed = true; }
    if (who.name) { if (who.name !== rec.name && rec.name && !rec.names.includes(rec.name)) rec.names = [...rec.names, rec.name].slice(-10); rec.name = who.name; rec.nameAt = now; changed = true; }
    if (who.wallet) { const n = rec.ledger.sent.length; trimSent(rec.ledger, who.wallet); if (n !== rec.ledger.sent.length) changed = true; }
    ensure(rec);
    if (loanTick(rec, now)) changed = true;   // 借金の 利子（毎晩 22:00 の 分を 開いた ときに 払う。払えないと 滞る）
    if (changed) await this.save(rec);
    if (rec.ledger.pending.length + rec.ledger.unknown.length) await this.mark(rec);   // 知らせそこねて いても ここで もう 1 回
    if (rec.req.out.length && this.env.MARKET) { await this.flushReq(rec); await this.save(rec); }   // 依頼の 板に 送りそこねた 分
    if (rec.au && rec.au.out && rec.au.out.length && this.env.MARKET) { await auSettle(this, rec); await this.save(rec); }   // 競り・フリマの 返事の とどかなかった 頼み
    if (rec.stock && (rec.stock.send || (rec.stock.q && Object.keys(rec.stock.q).length)) && this.env.MARKET) { await stockFlush(this, rec); await this.save(rec); }   // 株の 売り上げの 送りそこね（!換金 など act の 外で 数えた 分も）
    if (rec.trips.some((t) => t.calc) && (await this.state.storage.getAlarm()) == null) await this.state.storage.setAlarm(Date.now());   // 派遣の 計算が 止まって いたら もう 1 回
    else if (rec.loop && rec.loop.on && (await this.state.storage.getAlarm()) == null) { const t = rec.trips.find((x) => !x.done); if (t) await this.state.storage.setAlarm(Math.max(Date.now(), t.end)); }   // 周回の アラームが 止まって いたら
    await this.lkArm(rec);   // 個人ロッカーの 計算・周回の アラーム（止まって いたら）
    return rec;
  }

  // アラーム：派遣の 計算を 戦い 1 回 ぶん 進める。終わって いなければ すぐ つぎの アラーム
  //   とちゅうで 止められても（上限を こえた など）、しまって ある sim から やりなおす（同じ 種なので 同じ 結果。Cloudflare が アラームを くり返す）
  // ボーダーゾーンの ばったり：相手の Viewer を 呼ぶ あいだは 順番待ちの 鍵を 持たない（3 人が 同時に 呼び合って 止まらない ように）。返事が 来たら もう 1 回 鍵を とって 入れる
  async alarm() { const job = await this.run(() => this.calc()); if (job && job.bzMeet) await this.bzMeetRemote(job.bzMeet); }
  async calc() {
    const bz = await this.state.storage.get("bzsim"); if (bz && !bz.done) return this.bzCalc(bz);   // ボーダーゾーン（派遣とは 同時に 出られない）
    const sim = await this.state.storage.get("sim");
    if (!sim) {   // 個人ロッカーの 計算（ペットの 派遣の あと・ボーダーゾーンの 見回りの 前。見回りが 1 分ごとに 鳴る あいだも 進む）
      const ls = [...(await this.state.storage.list({ prefix: "lsim:" })).entries()];
      if (ls.length) return this.lkCalc(ls[0][0], ls[0][1]);
    }
    if (bz && bz.tick) { const job = await this.bzTick(bz); await this.lkTick(); return job; }   // 出撃中の 見回り（ばったり。1 分ごと）。ロッカーの 周回も
    if (!sim) { await this.loopTick(); await this.lkTick(); return; }
    if (!tripCalc(sim, 1)) { await this.state.storage.put("sim", sim); await this.state.storage.setAlarm(Date.now()); return; }
    const rec = await this.load();   // 記録を 読むのは 終わった ときだけ
    if (rec && tripDone(rec, sim)) {
      await this.save(rec); const t = rec.trips.find((x) => x.uid === sim.uid); if (t) await this.relay("end", { id: rec.id, uid: t.uid, end: t.end });
      const iv = invadeRelay(rec, sim); if (iv && !hidden(await this.env.DB.get("gate", "json"), rec.id)) await this.relay("pvp", iv);   // 侵入の 戦い：配信中なら 帯で
      await this.state.storage.delete("sim");
      if (t && rec.loop && rec.loop.on) await this.state.storage.setAlarm(Math.max(Date.now(), t.end));   // 周回：帰る 時間に うけとって つぎへ
      await this.lkArm(rec);   // 個人ロッカーの 周回・計算（ペットの 計算の あいだに 上書きされた ぶん）
      return;
    }
    await this.state.storage.delete("sim");
  }
  // ボーダーゾーンの 計算：1 歩ずつ（戦いは 1 回まで）。終わったら 記録に 中身を 入れる。bzsim は 帰還の ために うけとるまで 残す（done）
  async bzCalc(bz) {
    if (!bzStep(bz.S, 1)) { await this.state.storage.put("bzsim", bz); await this.state.storage.setAlarm(Date.now()); return; }
    const rec = await this.load();
    if (rec && bzDone(rec, bz)) await this.save(rec);
    bz.done = true; bz.tick = true; await this.state.storage.put("bzsim", bz);
    await this.state.storage.setAlarm(Date.now() + BZ_MEET.every * 1000);   // 出撃中は 1 分ごとに 見回る（ばったり。終わって いれば 見回りが 止める）
  }
  // 見回り（鍵の 中）：同じ ゾーンに いま いる 人を 名簿から 引く。出会えば 相手へ 送る 物を 返す（呼ぶのは alarm の 鍵の 外）
  async bzTick(bz) {
    const now = Date.now(), rec = await this.load(), r = rec && rec.bz && rec.bz.run;
    if (!r || r.uid !== bz.uid || now >= r.end) { bz.tick = false; await this.state.storage.put("bzsim", bz); return; }
    await this.state.storage.setAlarm(Math.min(r.end, now + BZ_MEET.every * 1000));
    if (bz.meeting > now) return;   // 前の 呼び出しが まだ 終わって いない
    if (locked(rec, this.env) || bzLocked(rec, this.env)) return;   // 工事中の 鍵（見つかる 側の /bzmeet と そろえる。返事を 入れる 段では 断らない：相手は もう 入れて いる）
    const ready = bzMeetReady(rec, bz, now); if (!ready || !this.env.LOUNGE) return;
    const gate = await this.env.DB.get("gate", "json"); if (hidden(gate, rec.id)) return;
    let foe = null;
    try { foe = (await (await this.lounge().fetch("https://lounge/bz-pick", { method: "POST", body: JSON.stringify({ id: rec.id, uid: r.uid }) })).json()).foe; } catch (e) {}
    if (!foe || foe.id === rec.id || hidden(gate, foe.id)) return;
    bz.meeting = now + BZ_HOLD_MS; await this.state.storage.put("bzsim", bz);   // 予約：返事を 入れるまで 帰還・うけとり・ほかの 人との ばったりを 断る（片方だけ 物が 動かない ように）
    return { bzMeet: { foe, uid: r.uid, ver: bz.ver || 0, now, hold: bz.meeting, ask: bzMeetAsk(rec, bz, ready, rand) } };
  }
  // 相手の Viewer へ（鍵の 外）→ 返事を 自分の 側に 入れる（鍵の 中。あいだに 帰還などで 変わって いたら 入れない）
  async bzMeetRemote(job) {
    let res = null;
    try { res = await (await this.env.VIEWER.get(this.env.VIEWER.idFromName("v:" + job.foe.id)).fetch("https://viewer/bzmeet", { method: "POST", body: JSON.stringify({ to: job.foe.uid, from: job.ask }) })).json(); } catch (e) {}
    await this.run(async () => {
      const rec = await this.load(), bz = await this.state.storage.get("bzsim"); if (!bz) return;
      if (bz.meeting === job.hold) delete bz.meeting;   // 予約を とく（返事が 来なくても）
      const ready = res && res.ok && (bz.ver || 0) === job.ver && bzMeetReady(rec, bz, job.now);
      if (!ready || ready.r.uid !== job.uid || !bzMeetDone(rec, bz, ready, job.ask, res, Date.now())) { await this.state.storage.put("bzsim", bz); return; }
      bz.ver = (bz.ver || 0) + 1;
      await this.state.storage.put("bzsim", bz); await this.save(rec); await this.state.storage.setAlarm(Date.now());   // その 歩から 計算しなおす（終わったら 見回りへ）
      if (res.fight) {   // 配信の 帯（派遣の ばったりと 同じ。鹿さんの カード）：同じ 種で 同じ 戦いを 再生する
        const L = res.winner === 0 ? res.give : job.ask.lose, took = { s: ((L && L.samples) || []).length, m: Object.values((L && L.mats) || {}).reduce((a, v) => a + v, 0) };
        await this.relay("pvp", { kind: "bz", A: job.ask.f, B: res.B, seed: res.seed, did: ready.r.area, zone: BZ_AREAS[ready.r.area].name, took });
      }
    });
  }
  // 周回の アラーム：帰って きた 派遣を うけとって、同じ ように また 出発（画面を とじて いても）
  async loopTick() {
    const rec = await this.load(), now = Date.now(); if (!rec || !rec.loop || !rec.loop.on) return;
    const t = rec.trips.find((x) => !x.done); if (!t || t.calc) return;
    if (now < t.end) { await this.state.storage.setAlarm(t.end); return; }   // 早く 鳴った
    const s = loopStep(rec, now, Math.floor(rand() * 2 ** 31));
    if (!s) { if (payWaiting(rec, t)) await this.state.storage.setAlarm(Date.now() + 5 * 60 * 1000); return; }   // 玉の 支払いの 返事待ち：あとで もう 1 回（返事が 来たら /acked からも 起こす）
    await this.relay("del", { id: rec.id, uid: s.uid }); await this.mythic(rec, t);   // 周回で うけとった 分も
    for (const e of s.r.earn || []) await this.earn(rec, e.kind, e.d, "trip.loop");   // ボスの アメジストは 帳簿へ
    const next = s.next;   // ビサイ諸島の 費用も クレジットで tripStart が 払う（払えなければ 周回が 止まる）
    await this.loopGo(rec, next);
    await this.save(rec);
  }
  // 周回の つぎの 出発：計算を アラームに あずけて、中継に 出す
  async loopGo(rec, s) {
    if (!s || !s.ok) return;
    await this.state.storage.put("sim", s.sim); await this.state.storage.setAlarm(Date.now());
    await this.relay("put", relayEntry(rec, rec.trips[rec.trips.length - 1]));
    const en = await this.encounter(rec, rec.trips[rec.trips.length - 1], Date.now());   // 周回でも 派遣先で ばったり
    if (en) for (const e of en.earn) await this.earn(rec, e.kind, e.d, "enc");
  }

  // ---------- 個人ロッカー（なかまだけの 派遣。2026-12-01）----------
  // 計算：枠ごとの sim（"lsim:枠"）を 戦い 1 回ずつ。終わったら 記録へ。侵入は 起きるが 配信の 帯には 出さない・遭遇戦と 中継の 一覧にも 出さない（鹿さんの カード）
  async lkCalc(key, sim) {
    if (!tripCalc(sim, 1)) { await this.state.storage.put(key, sim); await this.state.storage.setAlarm(Date.now()); return; }
    const rec = await this.load();
    if (rec && lkDone(rec, sim)) await this.save(rec);
    await this.state.storage.delete(key);
    await this.state.storage.setAlarm(Date.now());   // もう 1 回：ほかの 枠の 計算・ボーダーゾーンの 見回り・周回へ（それぞれが 自分の アラームを かけなおす）
  }
  // 周回の アラーム：帰って きた 枠を うけとって また 出発（画面を とじて いても）
  async lkTick() {
    const rec = await this.load(), now = Date.now(); if (!rec || !rec.lk) return;
    let changed = false;
    for (const k of lkSlots(rec)) {
      const s = lkLoopStep(rec, k, now, Math.floor(rand() * 2 ** 31)); if (!s) continue;
      changed = true; await this.mythic(rec, s.t);
      for (const e of s.r.earn || []) await this.earn(rec, e.kind, e.d, "lk.loop");
      if (s.next && s.next.ok) await this.state.storage.put("lsim:" + k, s.next.sim);
    }
    if (changed) await this.save(rec);
    await this.lkArm(rec);
  }
  // ロッカーの アラーム：計算の 箱が あれば いま・周回は 帰る 時間。いまの アラームより 早い ときだけ かける（ペットの 派遣・ボーダーゾーンの アラームを 消さない）
  async lkArm(rec) {
    const now = Date.now(); let at = lkWake(rec, now);
    if (lkSlots(rec).some((k) => (rec.lk.s[k].trips || []).some((t) => t.calc)) && (await this.state.storage.list({ prefix: "lsim:" })).size) at = now;   // 計算の 箱が ない 印だけの ときは 鳴らさない（鳴りつづけない ように）
    if (at == null) return;
    const cur = await this.state.storage.getAlarm();
    if (cur == null || at < cur) await this.state.storage.setAlarm(at);
  }

  // 物を 渡す（{ furniture, mats, equip, credits, snacks, hideout }。lounge-game.js の give）
  give(rec, g) { give(rec, g, Date.now()); }
  // 「この 人には まだ 配信の 画面に 送って いない 分が ある」と Lounge に 知らせる（配信が はじまったら まとめて 送る）
  async mark(rec) { try { await this.lounge().fetch("https://lounge/lg-mark", { method: "POST", body: JSON.stringify({ id: rec.id }) }); } catch (e) {} }
  async ask(rec, items) {
    try { return await (await this.lounge().fetch("https://lounge/lg", { method: "POST", body: JSON.stringify({ id: rec.id, items: [...toObs(rec.ledger), ...items] }) })).json(); }
    catch (e) { return {}; }   // 送れたか わからない ときは「返事が ない」と 同じ（2 重に ならない 方へ）
  }

  // 玉か アメジストを へらして 物を 渡す。配信中は OBS が 数を 持って いるので OBS に きく。配信して いない ときは 帳簿で 数える
  // plan：{ costs: [{ kind, d }], why, take, grant, refund }（lounge-game.js の 計画。お店は costs と grant だけ）
  // 玉と アメジストを いっしょに 払う ときは grp で まとめ、OBS は ぜんぶ 足すか なにも 足さないか
  async charge(rec, plan, wallet) {
    const L = rec.ledger, now = Date.now(), costs = plan.costs.filter((c) => c.d), take = plan.take || (() => {});
    if (!costs.length) { take(); this.give(rec, plan.grant); return { ok: true }; }
    const ops = costs.map((c) => ({ op: this.nextLop(rec), kind: c.kind, d: c.d, need: 1 })), grp = ops.length > 1 ? ops[0].op : null;
    if (grp) ops.forEach((o) => (o.grp = grp));
    if (plan.give) ops[0].give = plan.give;   // オーバーレイが 渡す 物（景品の コスメ）。払えた ときだけ 渡る
    const a = await this.ask(rec, ops), need = (k) => ops.reduce((x, o) => x + (o.kind === k ? o.d : 0), 0);
    if (a.offline && plan.online) return { ok: false, why: "コスメは 配信中だけ 買える（配信の 画面が 渡す）" };
    if (a.offline) {
      for (const k of new Set(ops.map((o) => o.kind))) {
        const bal = balanceOf(L, wallet, k);
        if (bal == null) return { ok: false, why: "玉と アメジストが まだ わかりません（配信で 1 回 チャットすると わかります）" };
        if (bal + need(k) < 0) return { ok: false, why: `足りない：${LABEL[k]} あと ${-(bal + need(k))}` };
      }
      ops.forEach((o) => L.pending.push({ op: o.op, kind: o.kind, d: o.d, why: plan.why, at: now }));
      take(); this.give(rec, plan.grant);
      await this.mark(rec);
      return { ok: true };
    }
    if (Array.isArray(a.res)) {
      settle(L, a.res, (g) => this.give(rec, g));   // いっしょに 送った 前の 分
      const rs = ops.map((o) => a.res.find((x) => x && x.op === o.op));
      if (rs.every((r) => r && r.ok)) { take(); this.give(rec, plan.grant); ops.forEach((o, i) => L.sent.push({ op: o.op, kind: o.kind, d: o.d, seq: +rs[i].seq || 0 })); return { ok: true }; }
      const ng = rs.find((r) => r && !r.ok);
      if (ng && ng.why === "short") {   // まとめて ことわられた ときは、ほんとうに 足りない 方を 出す
        const i = rs.findIndex((r) => r && r.bal >= 0 && r.bal + need(ops[rs.indexOf(r)].kind) < 0), o = ops[i];
        return { ok: false, why: o ? `足りない：${LABEL[o.kind]} あと ${-(rs[i].bal + need(o.kind))}` : "足りない" };
      }
      if (ng && GIVE_WHY[ng.why]) return { ok: false, why: GIVE_WHY[ng.why] };   // オーバーレイが 渡せなかった（玉は 引いて いない）
      if (ng) return { ok: false, why: "配信の 画面が まだ あなたを 知りません（配信で 1 回 チャットすると なおります）" };
    }
    take();   // 5 秒 返事が ない：素材などは 先に 取って おき、物は まだ 渡さない（払えなかったら refund で もどす）
    ops.forEach((o, i) => L.unknown.push({ op: o.op, kind: o.kind, d: o.d, why: plan.why, at: now, ...(grp ? { grp } : {}), ...(i === 0 ? { grant: plan.grant, refund: plan.refund, ...(plan.give ? { give: plan.give } : {}) } : {}) }));
    await this.mark(rec);
    return { ok: false, wait: true, why: "配信の 画面が こたえませんでした。つぎに つながった ときに 決まります（2 回 へる ことは ありません）" };
  }
  // ---------- みんなの依頼（Market への 送る 箱。返事が なければ のこして、つぎに また 送る） ----------
  market() { return this.env.MARKET.get(this.env.MARKET.idFromName("market")); }
  async flushReq(rec) {
    const R = rec.req, got = {};
    for (const e of [...R.out]) {
      const body = e.k === "post" ? { data: e.data } : e.k === "claim" ? { rid: e.rid, cid: e.cid, by: rec.id, name: rec.name, items: e.items } : { rid: e.rid, by: rec.id };
      let j;
      try { j = await (await this.market().fetch("https://market/" + e.k, { method: "POST", body: JSON.stringify(body) })).json(); } catch (x) { got[e.k + e.rid] = { ok: false, wait: true }; continue; }
      R.out = R.out.filter((x) => x !== e);
      got[e.k + e.rid] = j;
      const back = async (rw, fee = 0, co = "NOX") => { if (fee) refundSale(rec, co || "NOX", fee); const cr = rw.credits != null; this.give(rec, { reqBack: rw, ...(cr ? { credits: rw.credits + fee } : {}) }); for (const [kind, d] of [["balls", (rw.balls || 0) + (cr ? 0 : fee)], ["res", rw.res || 0]]) if (d > 0) await this.earn(rec, kind, d, "req:" + e.rid); };   // お礼と 手数料は クレジット（前に 玉で 出した 依頼は 玉で もどす）
      if (e.k === "post" && !j.ok) { await back(e.data.reward, e.data.fee, e.data.co); if (R.mine === e.rid) R.mine = null; }   // 板に 出せなかった：手数料も もどす
      if (e.k === "claim") {
        if (j.ok) { this.give(rec, { reqGet: j.reward, ...(j.reward.credits ? { credits: j.reward.credits } : {}) }); for (const [kind, d] of [["balls", j.reward.balls], ["res", j.reward.res]]) if (d > 0) await this.earn(rec, kind, d, "req:" + e.rid); }
        else this.give(rec, { reqBack: e.items });   // 届けられなかった 物は もどす
      }
      if (e.k === "cancel" && j.ok) { await back(j.never ? e.data.reward : j.reward, j.never ? e.data.fee : 0, e.data.co); if (R.mine === e.rid) R.mine = null; }   // 取り下げ：手数料は もどらない（板に 出て いなかった ときだけ もどす）
    }
    return got;
  }
  async reqDeliver(rec, b) {
    if (typeof b.rid !== "string") return { ok: false, why: "依頼を えらんで" };
    let g; try { g = await (await this.market().fetch("https://market/get?rid=" + encodeURIComponent(b.rid))).json(); } catch (e) { return { ok: false, why: "いまは 依頼の 板に つながらない" }; }
    if (!g.ok) return g;
    if (!g.req.open) return { ok: false, why: "その 依頼は もう 終わった" };
    if (g.req.by === rec.id) return { ok: false, why: "自分の 依頼には 届けられない" };
    if (rec.req.out.some((x) => x.k === "claim" && x.rid === b.rid)) return { ok: false, wait: true, why: "前に 届けた 分の 返事を 待って いる" };
    const t = takeFor(rec, g.req.want, b.uid);
    if (t.why) return { ok: false, why: t.why };
    const cid = `${rec.id}:${rec.at.toString(36)}:c${++rec.req.n}`;   // 届けの 番号（やりなおしと 新しい 届けを 見分ける）
    t.take(); rec.req.out.push({ k: "claim", rid: b.rid, cid, items: items(t.items) });   // 先に 取って おく（返事が なければ のこして つぎに また 届ける）
    const j = (await this.flushReq(rec))["claim" + b.rid] || { ok: false, wait: true };
    return j.ok ? { ok: true, reward: j.reward } : j.wait ? { ok: false, wait: true, why: "依頼の 板が こたえませんでした。つぎに 開いた ときに 決まります" } : { ok: false, why: j.why };
  }
  async reqCancel(rec) {
    const R = rec.req, rid = R.mine;
    if (!rid) return { ok: false, why: "出して いる 依頼は ない" };
    if (R.wait[rid]) return { ok: false, why: "まだ 払いが 決まって いない（配信の 画面の 返事を 待って いる）" };
    // 出す 頼みが 送る 箱に のこって いても、板に 出て いる かも しれない（返事だけ とどかなかった）。かならず 板に きく
    const p = R.out.find((x) => x.k === "post" && x.rid === rid), data = p ? p.data : null;
    if (p) R.out = R.out.filter((x) => x !== p);
    if (!R.out.some((x) => x.k === "cancel" && x.rid === rid)) R.out.push({ k: "cancel", rid, data: data || { reward: { balls: 0, res: 0, mats: [], equip: [] }, fee: 0 } });
    const j = (await this.flushReq(rec))["cancel" + rid] || { ok: false, wait: true };
    return j.ok ? { ok: true } : j.wait ? { ok: false, wait: true, why: "依頼の 板が こたえませんでした。つぎに 開いた ときに 決まります" } : { ok: false, why: j.why };
  }

  // 玉か アメジストを もらう（ボスの アメジストなど）。かならず 足す（配信して いない ときと、OBS が まだ その 人を 知らない ときは pending）
  async earn(rec, kind, d, why) {
    const L = rec.ledger, op = this.nextLop(rec), a = await this.ask(rec, [{ op, kind, d }]);
    if (Array.isArray(a.res)) {
      settle(L, a.res, (g) => this.give(rec, g));
      const r = a.res.find((x) => x && x.op === op);
      if (r && r.ok) { L.sent.push({ op, kind, d, seq: +r.seq || 0 }); return; }
    }
    if (a.offline || Array.isArray(a.res)) L.pending.push({ op, kind, d, why, at: Date.now() });
    else L.unknown.push({ op, kind, d, why, at: Date.now() });   // 返事が ない：わかるまで 数に 入れない（2 回 数えない）
    await this.mark(rec);
  }

  // ---------- 派遣先の 戦い（⑤）：出発の あとに 同じ 行き先の ほかの 人と たまに 出会う。答え：{ view（画面へ）, earn（帳簿へ） } か null ----------
  async encounter(rec, t, now) {
    if (!t || t.noEnc || !this.env.MARKET || !encReady(rec, jstDay(now))) return null;   // 遭遇戦を しない 設定（2026-12-01 鹿さんの カード）：自分から 出会わない
    const me = arenaFighter(rec); if (!me || t.party[0] !== rec.pets[0].uid) return null;
    const gate = await this.env.DB.get("gate", "json"); if (hidden(gate, rec.id)) return null;   // 入れない 人は 出会わない（BAN の 前から つづく 周回でも 帯に 出さない）
    let list = null; try { list = (await (await this.lounge().fetch("https://lounge/relay")).json()).list; } catch (e) { return null; }
    const foe = encPick(list, rec.id, t.did, rand, gate); if (!foe) return null;
    const r = encDone(rec, me, foe, rand);
    await this.arenaAsk("enc", { id: rec.id, a: me.card, foe: foe.id, A: r.A, B: r.B, seed: r.seed, win: r.win, did: r.did });   // ふたりの 記録・相手の ごほうび
    await this.relay("pvp", { kind: "enc", A: r.A, B: r.B, seed: r.seed, did: r.did, pay: r.pay });   // 配信中なら 帯で
    return { view: { foe: r.foe, win: r.win, upset: r.upset, credits: r.credits, res: r.res, did: r.did, A: r.A, B: r.B, seed: r.seed }, earn: r.res ? [{ kind: "res", d: r.res }] : [] };
  }

  // ---------- 闘技場（Market の 名簿・大会。相手の 強さは 相手の Viewer の /fighter） ----------
  async arenaAsk(path, body) { try { return await (await this.market().fetch("https://market/arena/" + path, { method: "POST", body: JSON.stringify(body) })).json(); } catch (e) { return null; } }
  async arena(rec, b, now) {
    const A = ensureArena(rec, jstDay(now)), me = arenaFighter(rec);
    if (!me) return { ok: false, why: "さきに ペットの 職業を えらんで" };
    if (b.a === "arena.view" || b.a === "arena.foes") {
      const pick = b.a === "arena.foes" || !A.foes.length, m = await this.arenaAsk("view", { id: rec.id, card: me.card, pick });
      if (!m || !m.ok) return { ok: false, why: "いまは Orbit Arena に つながらない" };
      if (m.foes) A.foes = m.foes;
      if (m.rate) A.rate = { ...m.rate, at: now };   // LINKERS の 格付け（主タスクの「上の 半分」などが 読む）
      return { ok: true, me: { ...me.card, w: A.w, l: A.l }, ...arenaMine(A), def: m.def, hold: { w: m.card.hw, l: m.card.hl }, tour: m.tour, last: m.last, enc: m.enc || [], lk: linkView(rec, now) };
    }
    if (b.a === "arena.match") {   // 大会の 試合を あとから 見る 材料
      try { return await (await this.market().fetch(`https://market/arena/match?day=${encodeURIComponent(String(b.day || ""))}&r=${+b.r || 0}&m=${+b.m || 0}`)).json(); } catch (e) { return { ok: false, why: "いまは Orbit Arena に つながらない" }; }
    }
    if (b.a === "arena.enc") {   // 派遣先の 戦いを あとから 見る 材料
      try { return await (await this.market().fetch(`https://market/arena/encget?id=${rec.id}&at=${+b.at || 0}`)).json(); } catch (e) { return { ok: false, why: "いまは Orbit Arena に つながらない" }; }
    }
    if (b.a === "arena.entry") return (await this.arenaAsk("entry", { id: rec.id, on: !!b.on, card: me.card })) || { ok: false, why: "いまは Orbit Arena に つながらない" };
    const c = duelCheck(rec, A, b); if (c.why) return { ok: false, why: c.why };
    if (hidden(await this.env.DB.get("gate", "json"), c.foe.id)) return { ok: false, why: "その 相手とは 戦えない（入れかえて べつの 相手に）" };   // あとから 入れなく なった 人
    let theirs = null;
    try { theirs = await (await this.env.VIEWER.get(this.env.VIEWER.idFromName("v:" + c.foe.id)).fetch("https://viewer/fighter")).json(); } catch (e) {}
    if (!theirs || !theirs.f) return { ok: false, why: "相手に つながらない（入れかえて べつの 相手に）" };
    const r = duelDone(rec, A, c.me, theirs, rand, now, fightBonus(rec, now));   // ファイトマネー：契約した 会社の グループの 好感度・家具
    if (r.win) { const lw = linkWin(rec, 1, now); if (lw) r.link = lw; }   // LINKERS の 契約：1 勝ごとの 払い
    const lg = await this.arenaAsk("log", { id: rec.id, a: c.me.card, b: c.foe.id, win: r.win, rk: fxOf(rec, "rank") });   // 相手の 守りの 記録・格付けの 点（つながらなくても 勝負は そのまま）
    if (lg && lg.rate) { A.rate = { ...lg.rate, at: now }; r.rate = lg.rate; }
    return r;
  }

  // ---------- モンスターの 闘技場（2026-11-23 鹿さんの カード「Lv50 にそろえる」「代表 1 体で 1 対 1」「ペットと同じ表」「案 A」）----------
  // ペットの 闘技場と 同じ 形で、Market の 道は /marena/（箱は「a:m:」）。相手の 代表の 戦う 形は 相手の Viewer の /mfighter
  async marenaAsk(path, body) { try { return await (await this.market().fetch("https://market/marena/" + path, { method: "POST", body: JSON.stringify(body) })).json(); } catch (e) { return null; } }
  async marena(rec, b, now) {
    const A = ensureArenaM(rec, jstDay(now)), NC = { ok: false, why: "いまは Orbit Arena に つながらない" };
    if (b.a === "arena.mlist") return { ok: true, list: monList(rec), rep: A.rep };
    if (b.a === "arena.mrep") return monRep(rec, A, b);
    if (b.a === "arena.mself") return selfTour(rec, b, rand);   // 自分の なかまの トーナメント（ごほうび なし・何回でも）
    const me = arenaMon(rec);
    if (b.a === "arena.mview" || b.a === "arena.mfoes") {
      const mine = { w: A.w, l: A.l, left: { duels: DUEL.perDay - A.n, paid: DUEL.paidPerDay - A.paid }, beat: A.beat, log: A.log, rep: A.rep };
      if (!me) return { ok: true, me: null, foes: [], ...mine, def: [], hold: { w: 0, l: 0 }, tour: null, last: null, n: (rec.tamed || []).length };   // 代表が まだ いない
      const pick = b.a === "arena.mfoes" || !A.foes.length, m = await this.marenaAsk("view", { id: rec.id, card: me.card, pick });
      if (!m || !m.ok) return NC;
      if (m.foes) A.foes = m.foes;
      return { ok: true, me: { ...me.card, w: A.w, l: A.l }, ...mine, foes: A.foes, def: m.def, hold: { w: m.card.hw, l: m.card.hl }, tour: m.tour, last: m.last, n: (rec.tamed || []).length };
    }
    if (b.a === "arena.mmatch") {   // 大会の 試合を あとから 見る 材料
      try { return await (await this.market().fetch(`https://market/marena/match?day=${encodeURIComponent(String(b.day || ""))}&r=${+b.r || 0}&m=${+b.m || 0}`)).json(); } catch (e) { return NC; }
    }
    if (!me) return { ok: false, why: "さきに 代表の 子を えらんで" };
    if (b.a === "arena.mentry") return (await this.marenaAsk("entry", { id: rec.id, on: !!b.on, card: me.card })) || NC;
    const c = mDuelCheck(rec, A, b); if (c.why) return { ok: false, why: c.why };
    if (hidden(await this.env.DB.get("gate", "json"), c.foe.id)) return { ok: false, why: "その 相手とは 戦えない（入れかえて べつの 相手に）" };
    let theirs = null;
    try { theirs = await (await this.env.VIEWER.get(this.env.VIEWER.idFromName("v:" + c.foe.id)).fetch("https://viewer/mfighter")).json(); } catch (e) {}
    if (!theirs || !theirs.f) return { ok: false, why: "相手に つながらない（入れかえて べつの 相手に）" };
    const r = duelDone(rec, A, c.me, theirs, rand, now, 0);   // 〔C〕ファイトマネーの 上乗せ・LINKERS の 契約は ペットだけ
    await this.marenaAsk("log", { id: rec.id, a: c.me.card, b: c.foe.id, win: r.win });   // 相手の 守りの 記録（つながらなくても 勝負は そのまま）
    return r;
  }

  // ---------- 3 体の 勝ち抜き（2026-11-24 鹿さんの カード）：Market の 道は /tarena/（箱は「a:t3:」）。相手の チームは 相手の Viewer の /tfighter ----------
  async tarenaAsk(path, body) { try { return await (await this.market().fetch("https://market/tarena/" + path, { method: "POST", body: JSON.stringify(body) })).json(); } catch (e) { return null; } }
  async tarena(rec, b, now) {
    const A = ensureArenaT(rec, jstDay(now)), NC = { ok: false, why: "いまは Orbit Arena に つながらない" };
    if (b.a === "arena.tteam") return monTeam(rec, A, b);
    if (b.a === "arena.tself") return selfTeamTour(rec, b, rand);   // 試す（3 体。ごほうび なし・何回でも）
    const me = arenaTeam(rec);
    if (b.a === "arena.tview" || b.a === "arena.tfoes") {
      const mine = { w: A.w, l: A.l, left: { duels: DUEL.perDay - A.n, paid: DUEL.paidPerDay - A.paid }, beat: A.beat, log: A.log, team: A.team };
      if (!me) return { ok: true, me: null, foes: [], ...mine, def: [], hold: { w: 0, l: 0 }, tour: null, last: null, n: (rec.tamed || []).length };
      const pick = b.a === "arena.tfoes" || !A.foes.length, m = await this.tarenaAsk("view", { id: rec.id, card: me.card, pick });
      if (!m || !m.ok) return NC;
      if (m.foes) A.foes = m.foes;
      return { ok: true, me: { ...me.card, w: A.w, l: A.l }, ...mine, foes: A.foes, def: m.def, hold: { w: m.card.hw, l: m.card.hl }, tour: m.tour, last: m.last, n: (rec.tamed || []).length };
    }
    if (b.a === "arena.tmatch") {
      try { return await (await this.market().fetch(`https://market/tarena/match?day=${encodeURIComponent(String(b.day || ""))}&r=${+b.r || 0}&m=${+b.m || 0}`)).json(); } catch (e) { return NC; }
    }
    if (!me) return { ok: false, why: "さきに 3 体を えらんで" };
    if (b.a === "arena.tentry") return (await this.tarenaAsk("entry", { id: rec.id, on: !!b.on, card: me.card })) || NC;
    const c = tDuelCheck(rec, A, b); if (c.why) return { ok: false, why: c.why };
    if (hidden(await this.env.DB.get("gate", "json"), c.foe.id)) return { ok: false, why: "その 相手とは 戦えない（入れかえて べつの 相手に）" };
    let theirs = null;
    try { theirs = await (await this.env.VIEWER.get(this.env.VIEWER.idFromName("v:" + c.foe.id)).fetch("https://viewer/tfighter")).json(); } catch (e) {}
    if (!theirs || !Array.isArray(theirs.f) || theirs.f.length !== 3) return { ok: false, why: "相手に つながらない（入れかえて べつの 相手に）" };
    const r = tDuelDone(rec, A, c.me, theirs, rand, now);
    await this.tarenaAsk("log", { id: rec.id, a: c.me.card, b: c.foe.id, win: r.win });
    return r;
  }

  // やること（POST /act { body: { op, a, … }, wallet }）。op は ブラウザが 作る 1 回ごとの 番号。wallet は 門番が KV から 作った 物
  async act(body, wallet) {
    const rec = await this.load(); if (!rec) return { ok: false, why: "記録が ない" };
    const op = typeof body.op === "string" && /^[\w-]{8,64}$/.test(body.op) ? body.op : "";
    if (!op) return { ok: false, why: "op が ない" };
    if (lockedAct(rec, body.a, this.env)) return { ok: false, lock: true, lockKind: lockKind(), why: lockWhy() };
    if (/^bz\./.test(String(body.a)) && bzLocked(rec, this.env)) return { ok: false, lock: true, why: BZ_WHY };   // ボーダーゾーンは 公開まで 2 人だけ   // 工事中（部屋・ショップ・両替の ほかは 止める）
    const money = MONEY.test(String(body.a)), out = (r) => ({ ...(money && wallet ? { ...r, wallet: this.purse(rec, wallet) } : r), credits: rec.credits }), now = Date.now();   // クレジットは いつも つける（上の 通貨の 札）
    if (wallet) trimSent(rec.ledger, wallet);
    const done = rec.ops.find((x) => x.op === op); if (done) return out(done.r);   // 2 回目は 1 回目の 答え
    insDue(rec, now);   // 時間が 来た 保険の 支払い（ミネルバ）を 倉庫へ
    loanTick(rec, now);   // 借金の 利子（毎晩 22:00 の 分。払えないと 滞る → 集合住宅に 取り立ての 部隊）
    facMigrate(rec); facDue(rec, now);   // 前の 施設の Lv を うつす（1 回だけ）・時間が 来た 建設と 研究を 終える
    let r;
    if (body.a === "room.save") {
      const clean = cleanRoom(body.items, rec.own.furniture, rec.room.size, layoutCells(roomType(rec), rec.room.size || N));   // しまうのは たしかめた 形だけ（送られた 物を そのまま しまわない）・部屋ごとの 間取り（ロフト・テラスなど）にも 置ける
      r = typeof clean === "string" ? { ok: false, why: clean } : { ok: true };
      if (r.ok) rec.room.items = clean;
    } else if (body.a === "room.light") {
      r = ["day", "night"].includes(body.light) ? { ok: true } : { ok: false, why: "昼か 夜" };
      if (r.ok) rec.room.light = body.light;
    } else if (body.a === "shop.buy") {
      const id = typeof body.id === "string" && SALE_IDS.includes(body.id) ? body.id : "";
      if (!id) r = { ok: false, why: "売って いない 品" };
      else if ((rec.own.furniture[id] || 0) >= FURN_MAX) r = { ok: false, why: "もう 持てない（" + FURN_MAX + " こまで）" };
      else { r = await this.charge(rec, { costs: [{ kind: "res", d: -priceOn(id, jstDay()) }], why: "shop:" + id, grant: { furniture: { [id]: 1 } } }, wallet); if (r.ok) r.got = [id]; }
    } else if (body.a === "prize.view") {
      r = { ok: true, prize: prizeView(rec, await this.env.DB.get("data", "json"), now) };
    } else if (body.a === "prize.buy") {
      const data = await this.env.DB.get("data", "json"), pl = prizePlan(rec, body, data, now);
      if (!pl.costs) r = { ok: false, why: pl.why };
      else { r = await this.charge(rec, pl, wallet); if (r.ok) r = { ...r, prize: prizeView(rec, data, now) }; }
    } else if (body.a === "shop.gacha") {
      const n = body.n === 10 ? 10 : body.n === 1 ? 1 : 0;
      if (!n) r = { ok: false, why: "1 回か 10 回" };
      else {
        const got = Array.from({ length: n }, () => pullId(rand)), g = { furniture: {} };   // 先に 引いて おく（返事が なくても 中身は かわらない）
        got.forEach((id) => (g.furniture[id] = (g.furniture[id] || 0) + 1));
        r = await this.charge(rec, { costs: [{ kind: "res", d: -GACHA_COST * n }], why: "gacha:" + n, grant: g }, wallet);
        if (r.ok) r.got = got;
      }
    } else if (body.a === "pet.first") r = petFirst(rec, body, rand);
    else if (body.a === "pet.job") r = petJob(rec, body);
    else if (body.a === "pet.switch") r = petSwitch(rec, body);   // いまの 子を かえる
    else if (body.a === "pet.take") r = petTake(rec, body);
    else if (body.a === "pet.grow") r = petGrow(rec, body);
    else if (body.a === "pet.sub") r = petSub(rec, body);
    else if (body.a === "pet.stat") r = petStat(rec, body);
    else if (body.a === "pet.gambits") r = petGambits(rec, body);
    else if (body.a === "pet.passives") r = petPassives(rec, body);   // パッシブの セット（8 つまで。2026-11-05）
    else if (body.a === "pet.style") r = petStyle(rec, body);
    else if (body.a === "pet.equip") r = equipSet(rec, { ...body, who: null });
    else if (body.a === "equip.best") r = equipBest(rec, body);   // おすすめ装備（えらび方・だれ）
    else if (body.a === "tame.equip") r = equipSet(rec, body.who ? body : { ...body, who: "-" });
    else if (body.a === "trip.start") {
      const seed = Math.floor(rand() * 2 ** 31);
      r = tripStart(rec, body, now, seed);   // ビサイ諸島の 費用は クレジットで その場で 払う（前は 玉で、配信の 画面の 返事を 待って いた。2026-10-28 の 決め）
      if (r.ok) loopNew(rec, body, now);   // 周回（3・5・10・ずっと）を えらんで いれば はじめる
      if (r.sim) { await this.state.storage.put("sim", r.sim); await this.state.storage.setAlarm(Date.now()); delete r.sim; }   // 計算は アラームで 少しずつ
      if (r.ok) await this.relay("put", relayEntry(rec, rec.trips[rec.trips.length - 1]));
      if (r.ok) { const en = await this.encounter(rec, rec.trips[rec.trips.length - 1], now); if (en) { r.enc = en.view; r.earn = [...(r.earn || []), ...en.earn]; } }   // 派遣先で ばったり（探索は そのまま）
    }
    else if (body.a === "trip.collect") {
      const t = rec.trips.find((x) => !x.done && (!body.uid || x.uid === body.uid)), g = t && t.got;   // tripCollect と 同じ さがし方
      r = tripCollect(rec, body, now); if (r.ok && t) { await this.relay("del", { id: rec.id, uid: t.uid }); await this.mythic(rec, t); }
      if (r.ok && g) { const nx = loopAfter(rec, g, r, now, Math.floor(rand() * 2 ** 31)); if (nx && nx.ok) { await this.loopGo(rec, nx); r.next = true; } }   // 周回中なら 自分で うけとっても つぎへ
    }
    else if (body.a === "lk.start") {   // 個人ロッカー：なかまだけの 派遣（中継・遭遇戦には 出さない）
      r = lkStart(rec, body, now, Math.floor(rand() * 2 ** 31));
      if (r.sim) { await this.state.storage.put("lsim:" + r.k, r.sim); await this.state.storage.setAlarm(Date.now()); delete r.sim; }
    }
    else if (body.a === "lk.collect") {
      const c = lkCollect(rec, body, now, Math.floor(rand() * 2 ** 31)); r = c.r;
      if (r.ok && c.t) await this.mythic(rec, c.t);
      if (c.next && c.next.ok) { await this.state.storage.put("lsim:" + body.k, c.next.sim); await this.state.storage.setAlarm(Date.now()); r.next = true; }
    }
    else if (body.a === "lk.loop") { r = lkLoopSet(rec, body, now); if (r.ok) await this.lkArm(rec); }
    else if (body.a === "lk.seen") r = lkLoopSeen(rec, body);
    else if (body.a === "loop.set") r = loopSet(rec, body, now);
    else if (body.a === "loop.seen") r = loopSeen(rec); else if (body.a === "box.take") r = boxTake(rec, now); else if (body.a === "box.sell") r = boxSell(rec, jstDay(), now);   // あずかり箱の 素材を ぜんぶ 売る
    else if (body.a === "trader.sell") r = sellAct(rec, body, jstDay());
    else if (body.a === "trader.trade") r = tradeAct(rec, body, jstDay());
    else if (body.a === "task.done") r = taskDone(rec, body, jstDay(), rand);
    else if (body.a === "dl.visit") r = dlVisit(rec, jstDay());
    else if (/^item\.(map|collar|snack3|recipe)$/.test(String(body.a))) r = useItem(rec, body);
    else if (body.a === "req.deliver") r = await this.reqDeliver(rec, body);
    else if (body.a === "req.cancel") r = await this.reqCancel(rec);
    else if (body.a === "tame.join") { r = tameJoin(rec, body); if (r.ok) { const m = mineLeave(rec, body.uid, rand, now); if (m && m.got && m.got.length) r.mined = m.got; } }   // 坑道で 掘って いた 子は やめる（掘った 分は 渡す）
    else if (body.a === "tame.back") r = tameBack(rec, body);
    else if (body.a === "snack.craft") r = snackCraft(rec, body, rand);
    else if (body.a === "ws.make") r = wsMake(rec, body, now, rand);
    else if (body.a === "fac.start") r = facStart(rec, body, now);   // 施設の 建設：始める（クレジット）・素材を 入れる・グラナート建設・燃料・つまみ
    else if (body.a === "fac.put") r = facPut(rec, body, now);
    else if (body.a === "fac.rush") r = facRush(rec, body, now);
    else if (body.a === "fac.fuel") r = facFuel(rec, body, now);
    else if (body.a === "fac.scaffold") r = facScaffold(rec, body, now);   // 足場（工房で 作った 物）
    else if (body.a === "bz.start") { r = bzStart(rec, body, now, Math.floor(rand() * 2 ** 31)); if (r.sim) { await this.state.storage.put("bzsim", r.sim); await this.state.storage.setAlarm(Date.now()); delete r.sim; await this.bzRoster("put", bzRosterEntry(rec, rec.bz.run)); } }   // 名簿：ばったり   // ボーダーゾーン：出撃（計算は アラームで）
    else if (body.a === "bz.recall") { const sim = await this.state.storage.get("bzsim"); r = sim && sim.meeting > now ? { ok: false, why: BZ_BUSY } : bzRecall(rec, sim, now); if (r.ok) { sim.ver = (sim.ver || 0) + 1; await this.state.storage.put("bzsim", sim); await this.state.storage.setAlarm(Date.now()); } }   // 帰還：いまの 歩から 出口へ
    else if (body.a === "bz.collect") { const ru = rec.bz && rec.bz.run && rec.bz.run.uid, sim = await this.state.storage.get("bzsim"); r = sim && sim.meeting > now ? { ok: false, why: BZ_BUSY } : bzCollect(rec, now); if (r.ok) { await this.state.storage.delete("bzsim"); if (ru) await this.bzRoster("del", { id: rec.id, uid: ru }); } }
    else if (body.a === "bz.appraise") r = bzAppraise(rec, body);   // 鑑定（ガラク）
    else if (body.a === "bz.sell") r = bzSell(rec, body);           // 会社に 納める
    else if (body.a === "bz.req") r = bzReqDo(rec, body, now, bzReqOpen(rec, bzLocked(rec, this.env)));
    else if (body.a === "bz.recycle") r = ecoRecycle(rec, body, bzReqOpen(rec, bzLocked(rec, this.env)));   // リサイクル（エコポイント）
    else if (body.a === "bz.eco") r = ecoBuy(rec, body, bzReqOpen(rec, bzLocked(rec, this.env)), now);      // エコポイントで 交換   // グループ・会社の 依頼に 納める
    else if (body.a === "ess.extract") r = essExtract(rec, body, (rec.ledger && rec.ledger.unknown) || []);   // あまった 子から エッセンス
    else if (body.a === "ess.make") r = essMake(rec, body, (rec.ledger && rec.ledger.unknown) || []);   // エッセンスで サブツリー・上位・特殊
    else if (body.a === "ess.sell") r = essSell(rec, body);   // エッセンスを クレジットで 売る
    else if (body.a === "order.sign") r = orderSign(rec, now);   // 島 3 の 夜の 招待の 誓約書に サイン
    else if (body.a === "crawl.save") r = crawlSave(rec, body, now);   // クローラーの 進み（どの 機械でも 同じ に）
    else if (/^td\.(help\.(post|list|send|view)|def\.start|def\.end)$/.test(body.a)) r = await tdhAct(this, rec, body, now);   // 集合住宅：助けを よぶ 掲示板と 防衛の 始め・終わり（募集を 締める・結果を 板へ）
    else if (/^td\.(build|rent|movein|out|buy|furn|furn\.off|furn\.auto|gear|gear\.off|price|scout|life|bp\.scrap|mod\.pick|mod\.set|mod\.off|mod\.scrap|mod\.craft|sp\.build|sp\.off|def\.start|def\.end)$/.test(body.a)) r = tdAct(rec, body, now);   // 集合住宅（増築・家賃・入居・防衛）
    else if (body.a === "fac.knob") r = facKnob(rec, body, now);
    else if (body.a === "ws.att") r = wsAtt(rec, body, rand, now);
    else if (body.a === "ws.proc") r = wsProc(rec, body, now);           // 加工：作物 → 布・建材
    else if (body.a === "smelt.put") r = smeltPut(rec, body, now);     // 精錬：炉に 入れる・受けとる・やめる
    else if (body.a === "smelt.take") r = smeltTake(rec, body, now);
    else if (body.a === "smelt.stop") r = smeltStop(rec, body, now);
    else if (body.a === "smelt.coal") r = smeltCoal(rec, body, now);   // 石炭を くべて 早める（2026-11-11）
    else if (body.a === "saw.put") r = sawPut(rec, body, now);         // 製材所：のこぎり台に 原木を 入れる・受けとる・やめる（2026-11-11）
    else if (body.a === "saw.take") r = sawTake(rec, body, now, rand);
    else if (body.a === "saw.stop") r = sawStop(rec, body, now, rand);
    else if (body.a === "bank.put") r = bankPut(rec, body, now);       // 会社の 窓口（2026-11-11）：預金（セレナ信託）・鉱石（ドルン鉱業）
    else if (body.a === "bank.take") r = bankTake(rec, body, now);
    else if (body.a === "bank.int") r = bankInt(rec, body, now);
    else if (body.a === "bank.borrow") r = loanBorrow(rec, body, now);   // セレナ信託の 借り入れ（2026-12-03）：借りる・返す
    else if (body.a === "bank.repay") r = loanRepay(rec, body, now);
    else if (body.a === "drn.buy") r = drnBuy(rec, body, now);
    else if (body.a === "clr.give") r = clrGive(rec, body, now);
    else if (body.a === "link.sign") r = linkSign(rec, body, now);
    else if (body.a === "ldn.buy") r = ldnBuy(rec, body, now);       // リンデン家具工房（効果の ある 家具）
    else if (body.a === "att.set") r = attSet(rec, body);
    else if (body.a === "att.off") r = attOff(rec, body);
    else if (body.a === "att.drop") r = attDrop(rec, body);
    else if (body.a === "farmv.view") { const v = farmvView(rec, now, rand); r = v ? { ok: true, farmv: v } : { ok: false, why: "農園は まだ 開いて いない" }; }   // 開いた とき：時間を 進めて しまう
    else if (body.a === "farmv.plant" || body.a === "farmv.harvest" || body.a === "farmv.harvestAll" || body.a === "farmv.preset" || body.a === "farmv.plantPreset" || body.a === "farmv.spr" || body.a === "farmv.soil" || body.a === "farmv.grow" || body.a === "farmv.skin") {
      const fn = { "farmv.plant": farmvPlant, "farmv.harvest": farmvHarvest, "farmv.harvestAll": farmvHarvestAll, "farmv.preset": farmvPreset, "farmv.plantPreset": farmvPlantPreset, "farmv.spr": farmvSpr, "farmv.soil": farmvSoil, "farmv.grow": farmvGrow, "farmv.skin": farmvSkin }[body.a];
      r = fn(rec, body, now, rand); if (r.ok) r = { ...r, farmv: farmvView(rec, now) };
    }
    else if (body.a === "mine.set") r = mineSet(rec, body, rand, now);
    else if (body.a === "mine.collect") r = mineCollect(rec, rand, now);
    else if (body.a === "mine.use") r = mineUse(rec, body, now);   // つるはし・ランプ（12 時間）
    else if (body.a === "nut.craft") r = nutCraft(rec, body);   // 栄養の おやつ（詳細ステータス。開いてから）
    else if (body.a === "nut.feed") r = nutFeed(rec, body, rand, now);
    else if (body.a === "nut.detox") r = nutDetox(rec, body, now);
    else if (body.a === "nut.break") r = nutBreak(rec, body, now);
    else if (body.a === "equip.scrap") r = equipScrap(rec, body, now, rand);   // 装備を 手放す（玉は 下の earn で 帳簿へ）
    else if (body.a === "tame.fuse") r = tameFuse(rec, body, rand, (uid) => mineLeave(rec, uid, rand, now));   // モンスターの 配合（親 2 体 → 子 1 体。坑道で 掘って いた 親は 掘った 分を 渡す）
    else if (body.a === "tame.sp") r = tameSp(rec, body);   // なかまの スキルポイント（手で 振る・自動の 入り切り）
    else if (body.a === "core.take") r = coreTake(rec, body);   // ブランクコア：装備から OP を 抜く（装備は なくなる）
    else if (body.a === "core.set") r = coreSet(rec, body);     // コアを 別の 装備に 付ける
    else if (body.a === "sphere.look") r = sphereLook(rec, body, now);   // スフィアの 鑑定（ガラク）
    else if (body.a === "sphere.lookAll") r = sphereLookAll(rec, now);   // まとめて 鑑定
    else if (body.a === "sphere.set") r = sphereSet(rec, body, now);     // スフィアを 空いた OP の 枠に はめる
    else if (body.a === "ws.draw") r = drawOp(rec, body, rand, now);     // 工房：素材で 空いた 枠に OP を 引く
    else if (body.a === "equip.auto") r = autoSellSet(rec, body);   // 派遣で 拾った ★N 以下の 装備を 自動で 売る 設定
    else if (/^arena\.(view|foes|duel|entry|match|enc)$/.test(String(body.a))) r = await this.arena(rec, body, now);
    else if (/^arena\.(mview|mfoes|mduel|mentry|mmatch|mrep|mlist|mself)$/.test(String(body.a))) r = await this.marena(rec, body, now);   // モンスターの 闘技場（2026-11-23）
    else if (/^arena\.(tview|tfoes|tduel|tentry|tmatch|tteam|tself)$/.test(String(body.a))) r = await this.tarena(rec, body, now);   // 3 体の 勝ち抜き（2026-11-24）
    else if (/^stock\.(view|buy|sell)$/.test(String(body.a))) {   // 株（トークン）
      r = stockLocked(rec, this.env) ? { ok: false, lock: true, why: STOCK_WHY } : await stockAct(this, rec, body, op);
      if (r.ok && r.ev) { for (const e of r.ev) bump(rec, e, jstDay(now)); delete r.ev; }   // 主タスク（買う・売る・もうけて 売る・ニュースの 会社）
    }
    else if (/^au\.(view|list|bid|buy|end)$/.test(String(body.a))) r = auLocked(rec, this.env) ? { ok: false, lock: true, why: AU_WHY } : await auAct(this, rec, body, now);   // 競り・フリマ（タスクは 門番の 中で 数える）
    else if (typeof body.a === "string" && Object.prototype.hasOwnProperty.call(PLANS, body.a)) {   // お金が いる やること：計画を 作って 帳簿で 払う（「constructor」などは 通さない）
      const plan = PLANS[body.a](rec, body, this.env);
      r = plan.costs ? await this.charge(rec, plan, wallet) : plan;
      if (r.ok && plan.item) r.item = plan.item;
      if (r.ok && plan.info) Object.assign(r, plan.info);
    } else r = { ok: false, why: "知らない やること" };
    actEvents(rec, String(body.a), r, body, jstDay(now));   // DEEP LINK/: の タスクに 数える（作る・収穫・景品 など）
    if (r.ok && r.earn) { for (const e of r.earn) await this.earn(rec, e.kind, e.d, String(body.a)); delete r.earn; }   // もらう 玉・アメジスト（ボス・売る・タスク）
    if (body.a === "req.post" && rec.req.out.length) {   // 払えたら すぐ 依頼の 板へ（返事が なければ「送って いる」。つぎに 開いた ときに また 送る）
      const f = await this.flushReq(rec), x = r.rid && f["post" + r.rid];
      if (x && x.wait) r = { ...r, sending: true }; else if (x && !x.ok) r = { ok: false, why: x.why };
    }
    await stockFlush(this, rec);   // 払った クレジットを 子会社の 売り上げとして 取引所へ（返事が なければ のこして つぎに）
    const keep = JSON.stringify(r).length > 600 ? { ok: r.ok, why: r.why, wait: r.wait } : r;   // 大きな 答えは 短くして おぼえる（記録を 小さく）
    rec.ops = [...rec.ops, { op, r: keep }].slice(-OPS_KEEP);
    await this.save(rec);
    return out(r);
  }

  // 帳簿を 入れた いまの 玉と アメジスト（わからない 人は known: false）
  purse(rec, w) {
    if (!w || !w.known) return { known: false, balls: 0, res: 0 };
    return { known: true, balls: balanceOf(rec.ledger, w, "balls"), res: balanceOf(rec.ledger, w, "res") };
  }

  // ほかの 人に 見せる 分だけ（部屋と 名前。持ち物の 数や 玉は 出さない）
  view(rec) { return { name: rec.name, login: rec.login, room: rec.room }; }
  mine(rec, w) {
    const now = Date.now(); dropOld(rec, now); facMigrate(rec); facDue(rec, now); insDue(rec, now);   // 時間が 来た 保険の 支払いも 届けて 見せる（なにか 操作するまで タスクが 0 の ままに 見えた。2026-11-07）
    return { id: rec.id, lock: locked(rec, this.env), lockKind: lockKind(), login: rec.login, name: rec.name, nameAt: rec.nameAt, names: rec.names, room: rec.room, own: ownView(rec.own), wallet: this.purse(rec, w), waiting: rec.ledger.unknown.length,
      pets: rec.pets.map((p, i) => { if (!p.type) return { ...p }; const build = fighterOf(p, rec);   // band：クローラーの 帯の 形（先頭の ペットだけ。M-031 ①）
        return { ...p, sp: { all: spTotal(p.lv), left: spTotal(p.lv) - spUsed(p) }, freeLeft: freeIsAuto(p) ? 0 : freeTotal(p.lv) - Object.values(p.free || {}).reduce((a, v) => a + v, 0), build, band: i ? null : bandOf(build), resetPrice: RESET_PRICE(p.lv) }; }),
      tamed: rec.tamed, party: rec.party, mine: mineView(rec, now), farmv: farmvView(rec, now), crawl: crawlView(rec), td: tdView(rec, now), eliteSubs: eliteSubs(rec), order: orderView(rec), ess: essView(rec), bz: { ...bzMe(rec, now), open: !bzLocked(rec, this.env), req: bzReqView(rec, now, bzReqOpen(rec, bzLocked(rec, this.env))), eco: ecoView(rec, bzReqOpen(rec, bzLocked(rec, this.env))) }, stock: { open: !stockLocked(rec, this.env), h: (rec.stock && rec.stock.h) || {}, lv: (rec.stock && rec.stock.lv) || [], pull: (rec.stock && rec.stock.pull) || null }, smelt: rec.smelt || [], saw: rec.saw || [], loop: rec.loop || null, lab: rec.lab, labQ: rec.labQ || [], hideout: rec.hideout, knob: rec.knob || {}, fac: facView(rec, now), credits: rec.credits, snacks: rec.snacks, tools: rec.tools, explore: rec.explore, seen: rec.seen, met: rec.met,
      stash: { cap: stashCap(rec) }, equipCap: equipCap(rec), autoSell: rec.autoSell || null, trips: rec.trips.map((t) => tripView(t, now)), lk: lkView(rec, now), deeplink: deeplinkView(rec, jstDay(now)), desk: deskView(rec, now), loan: loanView(rec, now), req: { mine: rec.req.mine, sending: rec.req.out.length } };
  }

  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    try {
      if (url.pathname === "/init" && req.method === "POST") { const who = await req.json(); return res(this.mine(await this.run(() => this.init(who)), who.wallet)); }
      if (url.pathname === "/public") { const rec = await this.load(); return rec ? res(this.view(rec)) : res({ error: "none" }, 404); }
      // 競りの 確かめの 口（門番の /api/check/au から。門番が 鍵を 確かめて から 呼ぶ。2026-12-03 鹿さんの カード）：品が 届いたか・どこに あるか。読む だけ（順番待ちを 通らない）
      if (url.pathname === "/au-audit") { const rec = await this.load(), sp = (k) => String(url.searchParams.get(k) || "").split(",").filter(Boolean).slice(0, 20); return rec ? res({ ok: true, ...auAudit(rec, sp("lids"), sp("ids")) }) : res({ ok: false, none: true }); }
      // 闘技場から：いまの ペットの 戦う 形（読むだけ。順番待ちを 通らない ので、デュエルの 相手どうしで 待ちあわない）
      if (url.pathname === "/fighter") { const rec = await this.load(), f = rec && !locked(rec, this.env) && arenaFighter(rec); return f ? res({ ...f, rk: fxOf(rec, "rank") }) : res({ error: "none" }, 404); }   // rk：大会の 格付けの 点の 上乗せ（家具）
      if (url.pathname === "/tfighter") { const rec = await this.load(), f = rec && !locked(rec, this.env) && arenaTeam(rec); return f ? res(f) : res({ error: "none" }, 404); }   // 3 体の チーム（Lv50。2026-11-24）
      if (url.pathname === "/mfighter") { const rec = await this.load(), f = rec && !locked(rec, this.env) && arenaMon(rec); return f ? res(f) : res({ error: "none" }, 404); }   // モンスターの 代表（Lv50。2026-11-23）
      // ほかの Viewer から：ボーダーゾーンの ばったり（見つかった 側。lounge-border.js の bzMeetIn）。ほかの Viewer は 呼ばない ので 鍵の 中で 決める
      if (url.pathname === "/bzmeet" && req.method === "POST") {
        const b = await req.json().catch(() => ({}));
        return res(await this.run(async () => {
          const rec = await this.load(), sim = await this.state.storage.get("bzsim"), now2 = Date.now();
          if (!rec || !sim || !b || !b.from || typeof b.to !== "string" || locked(rec, this.env) || bzLocked(rec, this.env) || sim.meeting > now2) return { ok: false };   // meeting：自分も 相手を 呼んで いる ところ
          const gate = await this.env.DB.get("gate", "json"); if (hidden(gate, rec.id) || hidden(gate, b.from.id)) return { ok: false };
          const r = bzMeetIn(rec, sim, now2, b.from, b.to, rand, Math.floor(rand() * 2 ** 31));
          if (!r.ok) return { ok: false };
          sim.ver = (sim.ver || 0) + 1;
          await this.state.storage.put("bzsim", sim); await this.save(rec); await this.state.storage.setAlarm(Date.now());   // その 歩から 計算しなおす
          return r;
        }));
      }
      if (url.pathname === "/act" && req.method === "POST") {
        this.hits = this.hits.filter((t) => now - t < RATE.ms);
        if (this.hits.length >= RATE.n) return res({ ok: false, why: "1 秒に 5 回まで" }, 429);
        this.hits.push(now);
        const b = await req.json();
        return res(await this.run(() => this.act(b.body || {}, b.wallet || null)));
      }
      // Lounge から：鹿物語の チャットの !換金・!貸し玉（オーバーレイが 運ぶ。lounge-money.js の cashDo）。記録が ない 人は ことわる
      if (url.pathname === "/cash" && req.method === "POST") {
        const b = await req.json().catch(() => ({}));
        return res(await this.run(async () => {
          const rec = await this.load();
          if (!rec) return { ok: false, why: "MONO LINK に まだ 入って いない（ラウンジを 1 回 開くと 使える）" };
          const r = cashDo(rec, b); if (r.ev) { bump(rec, r.ev, jstDay()); delete r.ev; } if (r.save) { delete r.save; await this.save(rec); }   // 換金は 主タスクに 数える（ヨル）
          return r;
        }));
      }
      // Market から：依頼の 知らせ（届いた 物・期限で もどる お礼）・闘技場の 大会の ごほうび。同じ mid は 1 回だけ
      if (url.pathname === "/inbox" && req.method === "POST") {
        const m = await req.json();
        return res(await this.run(async () => {
          const rec = await this.load();
          if (!rec || typeof m.mid !== "string" || rec.req.done.includes(m.mid)) return { ok: true };
          const arena = typeof m.why === "string" && m.why.startsWith("arena:"), now = Date.now();   // 大会の 賞金：ファイトマネーの 上乗せ・LINKERS の 契約の 払い（2026-11-11）
          this.give(rec, arena && m.give && m.give.credits > 0 ? { ...m.give, credits: Math.round(m.give.credits * (1 + fightBonus(rec, now))) } : m.give);
          if (arena && Number.isInteger(m.wins) && m.wins > 0) linkWin(rec, Math.min(m.wins, 5), now);
          if (m.td && typeof m.td === "object") tdhInbox(rec, m);   // 集合住宅の 手伝いの ごほうび（シグナル）と 送った 子の 引き上げ
          for (const e of Array.isArray(m.earn) ? m.earn : []) if ((e.kind === "balls" || e.kind === "res") && Number.isInteger(e.d) && e.d > 0) await this.earn(rec, e.kind, e.d, typeof m.why === "string" ? m.why : "req:" + m.mid);   // why：闘技場の 大会は "arena:日"
          if (m.clear && rec.req.mine === m.clear) rec.req.mine = null;
          if (m.clear) rec.req.out = rec.req.out.filter((x) => !(x.k === "post" && x.rid === m.clear));   // 板に 出て 終わった 依頼を もう 1 回 出さない
          rec.req.done = [...rec.req.done, m.mid].slice(-200);
          await this.save(rec);
          return { ok: true };
        }));
      }
      // Lounge から：配信が はじまった ときに まとめて 送る 分
      if (url.pathname === "/pending") { const rec = await this.load(); return res({ items: rec ? toObs(rec.ledger) : [] }); }
      // Lounge から：OBS の 返事（まとめ送りの 分・おそく 来た 分）
      if (url.pathname === "/acked" && req.method === "POST") {
        const b = await req.json();
        return res(await this.run(async () => {
          const rec = await this.load(); if (!rec) return { left: 0 };
          const left = settle(rec.ledger, b.res, (g) => this.give(rec, g));
          await this.save(rec);
          if (rec.loop && rec.loop.on) await this.state.storage.setAlarm(Date.now());   // 周回：支払いが 決まったら つづきへ（返事待ちで 止まって いた ぶん）
          return { left };
        }));
      }
    } catch (e) { return res({ ok: false, why: "こわれた 頼み" }, 400); }
    return res({ error: "notfound" }, 404);
  }
}
