// 借り入れ（セレナ信託・SRN）と 借金（2026-12-03 鹿さんの 頼みと カード 3 回。決まりは docs/mono-link-leverage.md。〔決〕は 鹿さんの 決め・〔C〕は Claude の 案）
// 〔決〕借金は 1 人 合わせて 50 万まで（借りられるのは 50 万 − いまの 借金。レバレッジで 足りない 分は 50 万を こえても 借金に なる）
// 〔決〕利子は 1 日 3% を 基準に ハルモニアの 好感度で 1〜10%（数は ./stocks.js の LOAN）。毎晩 22:00 に 持ち クレジットから 払う
// 〔決〕借りた 翌日からの 利子が 払えないと（1 晩で すぐ。カード 4）「滞る」→ 集合住宅の 電波塔に 取り立ての 部隊（lounge-td.js）。返済すれば 消える
// 〔決〕滞りは 払えなかった 利子（acc）を ぜんぶ 返すと 消える（元金は 残って よい。2026-12-03 鹿さんの カード 4「払えなかった利子を返す」）。消えると 取り立ての 部隊と おびえも 消える
// 〔C〕はじめての 利子は 借りた 日の 次の 日の 22:00（借りた 日の 22:00 には 払わない）。払えなかった 利子は 借金に 足す（ただし 利子は 元金に だけ かける。ふくらみすぎない）
// 〔C〕返す ときは 払えなかった 利子から 先に うめる・払った 利子は セレナ信託の 売り上げ（トークンの 配当と ハルモニアの 好感度）
// 〔C〕利子は 22:00 の あと はじめて 記録を 開いた ときに、その ときの 持ち クレジットから 払う（門番は 人の 記録を 開いた ときに 追いつく。viewer.js の act と init）
// 記録 rec.loan = { pr：元金（借りた 額 ＋ レバレッジで 足りなかった 分）, acc：払えなかった 利子, d：利子を 数えた 日（22:00 で かわる 日の 番号）, late：滞った 時刻,
//   paid：払った 利子の 合計, got：借りた 合計, lev：レバレッジで 借金に なった 合計, last：さいごに 数えた 夜 { d, n, due, pay } }。借金 ＝ pr ＋ acc
// 受付（viewer.js）：bank.borrow {n}（借りる）・bank.repay {n}（返す。借金より 多ければ 借金の ぶんだけ。答えの clear は 借金が 0・cured は この 返済で 滞りが 消えた）
import { LOAN, loanRate, loanDue as dueOf } from "./stocks.js";
import { gaffOf } from "./lounge-faction.js";
import { sale } from "./lounge-stock.js";

const HOUR = 3600e3, DAY = 864e5;
const fmt = (n) => n.toLocaleString("ja-JP");
export const loanDay = (now) => Math.floor((now + (9 - LOAN.hour) * HOUR) / DAY);   // 22:00 で かわる 日の 番号（預金の bankDay と 同じ。22:00 の ときの 日本の 日付と 同じ 数）
const dayAt = (d) => d * DAY - (9 - LOAN.hour) * HOUR;   // その 日の はじまり（22:00）の 時刻
const jstDay = (t) => Math.floor((t + 9 * HOUR) / DAY);
export const debtOf = (rec) => { const L = rec && rec.loan; return L ? Math.max(0, (L.pr || 0) + (L.acc || 0)) : 0; };
export const lateOf = (rec) => (debtOf(rec) > 0 && rec.loan.late) || null;
export const loanRateOf = (rec) => loanRate(gaffOf(rec).harmonia);
const loanRec = (rec) => { const L = (rec.loan ||= {}); for (const k of ["pr", "acc", "paid", "got", "lev"]) if (!Number.isFinite(L[k])) L[k] = 0; return L; };
// 借金が 0 から ふえる とき：利子は 次の 日の 22:00 から・滞りは なし
const open = (rec, now) => { const had = debtOf(rec) > 0, L = loanRec(rec); if (!had) { L.d = jstDay(now); L.late = null; } return L; };
const amount = (b) => (b && Number.isInteger(b.n) && b.n >= 1 && b.n <= 1e9 ? b.n : 0);

// 毎晩 22:00 の 利子（読んだ ときに 追いつく）。何日ぶんでも 1 回で 数える（元金も 利子の 率も その あいだ かわらない）
export function loanTick(rec, now = Date.now()) {
  const L = rec && rec.loan; if (!L || !(debtOf(rec) > 0)) return false;
  const d = loanDay(now);
  if (!Number.isFinite(L.d)) { L.d = jstDay(now); return true; }
  if (d <= L.d) return false;
  const n = d - L.d, due = dueOf(L.pr || 0, loanRateOf(rec)), all = due * n, pay = Math.min(all, Math.max(0, Math.floor(rec.credits || 0)));
  rec.credits = (rec.credits || 0) - pay; L.paid = (L.paid || 0) + pay; if (pay) sale(rec, "SRN", pay);
  if (pay < all) { L.acc = (L.acc || 0) + all - pay; if (!L.late) L.late = dayAt(L.d + Math.floor(pay / due) + 1); }   // 払いきれなかった はじめての 夜から 滞る
  L.last = { d, n, due: all, pay };
  L.d = d;
  return true;
}
export function loanBorrow(rec, b, now = Date.now()) {
  const n = amount(b);
  if (!n) return { ok: false, why: "借りる 額を 入れて" };
  loanTick(rec, now);
  const left = Math.max(0, LOAN.cap - debtOf(rec));
  if (n > left) return { ok: false, why: left ? `借りられるのは あと ${fmt(left)}（借金は 合わせて ${fmt(LOAN.cap)} まで）` : `借金が ${fmt(LOAN.cap)} に とどいて いる（返すと また 借りられる）` };
  const L = open(rec, now); L.pr += n; L.got += n; rec.credits = (rec.credits || 0) + n;
  return { ok: true, n, loan: loanView(rec, now) };
}
export function loanRepay(rec, b, now = Date.now()) {
  loanTick(rec, now);
  const debt = debtOf(rec), n0 = amount(b);
  if (!debt) return { ok: false, why: "借金は ない" };
  if (!n0) return { ok: false, why: "返す 額を 入れて" };
  const n = Math.min(n0, debt);
  if (n > Math.floor(rec.credits || 0)) return { ok: false, why: `クレジットが 足りない（${fmt(n)} いる）` };
  const L = loanRec(rec), a = Math.min(n, L.acc), wasLate = !!lateOf(rec);
  rec.credits -= n; L.acc -= a; L.pr -= n - a; if (a) { L.paid += a; sale(rec, "SRN", a); }   // 〔C〕払えなかった 利子から 先に（利子は セレナ信託の 売り上げ）
  const clear = debtOf(rec) <= 0, cured = wasLate && L.acc <= 0;
  if (clear) { L.pr = 0; L.acc = 0; L.late = null; L.d = null; }   // 借金が 0：利子も 止まる
  else if (cured) L.late = null;   // 〔決〕払えなかった 利子を ぜんぶ 返すと 滞りが 消える（元金は 残って よい。カード 4）→ 襲撃の 欄から 消え、おびえも もどる（lounge-td.js の fearSync）
  return { ok: true, n, clear, cured, loan: loanView(rec, now) };
}
// レバレッジの 足りない 分（トークンの 夜の 引き・売った ときの マイナス）：持ち クレジット → 借金の 順で 引く。借金は 50 万を こえても よい〔決〕
export function loanTake(rec, n, now = Date.now()) {
  const k = Number.isFinite(n) && n > 0 ? Math.ceil(n) : 0;
  if (!k) return { cr: 0, debt: 0 };
  loanTick(rec, now);
  const cr = Math.min(Math.max(0, Math.floor(rec.credits || 0)), k), rest = k - cr;
  rec.credits = (rec.credits || 0) - cr;
  if (rest) { const L = open(rec, now); L.pr += rest; L.lev += rest; }
  return { cr, debt: rest };
}
// 画面に 渡す ようす（/api/me の loan）
export function loanView(rec, now = Date.now()) {
  const L = (rec && rec.loan) || {}, debt = debtOf(rec), rate = loanRateOf(rec), d = loanDay(now);
  return { debt, pr: L.pr || 0, acc: L.acc || 0, cap: LOAN.cap, room: Math.max(0, LOAN.cap - debt), rate, next: debt ? dueOf(L.pr || 0, rate) : 0,
    nextAt: debt ? dayAt(Math.max(d, Number.isFinite(L.d) ? L.d : d) + 1) : null, late: lateOf(rec), paid: L.paid || 0, got: L.got || 0, lev: L.lev || 0, last: L.last || null };
}
