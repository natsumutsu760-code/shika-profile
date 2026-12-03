// DEEP LINK/: の 株（トークン）の 画面。deeplink.html の 右の 窓に 出す（左の 一覧の「ほか」→「株」）
// 鹿さんの 決め：トークン＝株・クレジットで 売り買い・配当・DEEP LINK の ニュース欄に 株の 動きと 小さな 見出し（docs/mono-link-deeplink-story.md）
// 並べ方は 鹿さんの カード「A 一覧＋右で 決める」（2026-11-05）：タブ（銘柄・持ち株・ニュース）・グループの チップ・ならべる。スマホは 決める 所が 上
// データは 門番の stock.view（lounge-server/lounge-stock.js）。値の 式は stocks.js
import { STOCKS, CO, GROUPS, ST, minShares, LEV, levBuy, levSell } from "./stocks.js";   // LEV・levBuy・levSell：レバレッジ（2026-12-03。docs/mono-link-leverage.md）

const fmt = (n) => Math.round(n).toLocaleString("ja-JP");
const p1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const pct = (a, b) => (b ? (a / b - 1) * 100 : 0);
const sign = (n) => (n > 0 ? "＋" : n < 0 ? "−" : "±") + fmt(Math.abs(n));
const chg = (x) => { const d = pct(x.p, x.p24), a = Math.abs(d) < 0.05 ? 0 : d; return `<span class="chg ${a > 0 ? "up" : a < 0 ? "dn" : ""}">${a > 0 ? "▲" : a < 0 ? "▼" : "─"}${Math.abs(a).toFixed(1)}%</span>`; };
// ニュースの 見出し（会社ごとの 一言。代理戦争を にじませる。Claude の 案）
const WHY = {
  VLC: ["国境の 緊張で 受注が ふえた", "停戦の うわさで 売られた"], ODH: ["討伐の 依頼が 相次ぐ", "狩り場の 封鎖で 足踏み"], DRN: ["坑道の 採掘量が ふえた", "落盤の 報告で 売られた"], HLX: ["施設の 電力が 足りない", "送電網の 故障が 響いた"],
  MLV: ["救護の 需要が ふえた", "新薬の 治験が 遅れた"], AMB: ["保険の 契約が ふえた", "支払いが かさんだ"], SRN: ["預金が 集まって いる", "取りつけの うわさ"], CLR: ["収穫期の 需要", "作物の 病気の うわさ"],
  RSL: ["防具の 注文が ふえた", "布の 値上がりが 響いた"], GRN: ["施設の 工事が 相次ぐ", "工期の 遅れが 響いた"], LDN: ["家具の 新作が 話題", "注文の 取り消しが 続く"], CRV: ["島への 便が 満席", "嵐で 便が 止まった"],
  GLK: ["鑑定の 行列が できた", "掘り出し物が 減った"], NOX: ["換金の 窓口が 混雑", "情報の 出どころに 疑い"],
};
export function newsText(n) {
  const c = CO[n.co]; if (!c) return "";
  if (n.k === "up" || n.k === "down") return `${c.name}、24 時間で ${Math.abs(n.d)}% ${n.k === "up" ? "上昇" : "下落"}（${WHY[n.co][n.k === "up" ? 0 : 1]}）`;
  if (n.k === "high") return `${c.name}、値が 上限の ${ST.max} に`;
  if (n.k === "low") return `${c.name}、値が 下限の ${ST.min} に`;
  if (n.k === "div") return `きょうの 配当 1 位：${c.name}（1 トークン ${n.d} クレジット）`;
  return "";
}
// 配当は クレジットで 入る。数だけ だと トークンで もらえる ように 見えた ので「クレジット」を 付ける（2026-11-15 鹿さんの カード「クレジットと わからない」）
const divMine = (v) => (v >= 1 ? `${fmt(Math.floor(v))} クレジット` : "1 クレジット 未満（もちこし）");
const when = (at) => { const d = new Date(at + 9 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, "0")}:00`; };
export const newsNew = (K) => (K && K.news ? K.news.filter((n) => K.now - n.at < 864e5).length : 0);
// レバレッジの 持ち分（stock.view の mine.lv：[{ co, x 倍率, n 持ち数, m 証拠金の 残り, b 基準 }]）
const lvAll = (K) => (K && K.mine && K.mine.lv) || [];
const lvOf = (K, co) => lvAll(K).filter((p) => p.co === co);
const lvN = (K, co) => lvOf(K, co).reduce((a, p) => a + p.n, 0);
export const heldN = (K) => (K && K.mine ? new Set([...Object.keys(K.mine.h).filter((co) => K.mine.h[co] > 0), ...lvAll(K).map((p) => p.co)]).size : 0);

// 小さな 線（一覧の 24 時間）と 大きな 線（右の 7 日）
function spark(hs, w, h, big) {
  const a = hs.length > 1 ? hs : [hs[0] || 100, hs[0] || 100], lo = Math.min(...a), hi = Math.max(...a), r = hi - lo || 1;
  const pts = a.map((v, i) => `${((i / (a.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - lo) / r) * (h - 4)).toFixed(1)}`).join(" ");
  const up = a[a.length - 1] >= a[0];
  return `<svg class="${big ? "chart" : "spk"} ${up ? "up" : "dn"}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
}
const sorted = (K, S) => {
  const L = K.list.filter((x) => S.sg === "all" || CO[x.co].g === S.sg);
  if (S.ssort === "move") return [...L].sort((a, b) => Math.abs(pct(b.p, b.p24)) - Math.abs(pct(a.p, a.p24)));
  if (S.ssort === "div") return [...L].sort((a, b) => b.div - a.div);
  return L;   // グループ順（表の 順）
};
const row = (x, K, S) => { const c = CO[x.co], n = (K.mine.h[x.co] || 0) + lvN(K, x.co);
  return `<li><button class="srow" data-sco="${x.co}" aria-pressed="${S.sco === x.co}"><span class="kd">${x.co}</span><span class="nm">${c.name}${n ? `<small>保有 ${fmt(n)}</small>` : ""}</span>${spark(x.hist.slice(-24), 56, 18)}<span class="px">${p1(x.p)}</span>${chg(x)}</button></li>`; };

function listTab(K, S) {
  const cnt = (g) => K.list.filter((x) => g === "all" || CO[x.co].g === g).length;
  const chips = `<div class="filt"><span class="lb">グループ</span>${["all", "sva", "harmonia", "tcu", "neutral"].map((g) => `<button class="chip" data-sg="${g}" aria-pressed="${S.sg === g}">${g === "all" ? "ぜんぶ" : g === "harmonia" ? "ハルモニア" : GROUPS[g].name} ${cnt(g)}</button>`).join("")}
    <span class="lb">ならべる</span>${[["group", "グループ順"], ["move", "動いた順"], ["div", "配当"]].map(([k, l]) => `<button class="chip" data-ssort="${k}" aria-pressed="${S.ssort === k}">${l}</button>`).join("")}</div>`;
  const L = sorted(K, S);
  let rows = "";
  if (S.ssort === "group") { for (const g of Object.keys(GROUPS)) { const xs = L.filter((x) => CO[x.co].g === g); if (xs.length) rows += `<li class="gh">${GROUPS[g].name}</li>` + xs.map((x) => row(x, K, S)).join(""); } }
  else rows = L.map((x) => row(x, K, S)).join("");
  const rl = S.bzq ? reqLeft(S.bzq) : 0;
  return `<div class="sgrid"><div class="slist">${chips}${rl ? `<p class="rqn">サンプルの 依頼：のこり ${rl} 社（会社を えらぶと 右に 出る）</p>` : ""}<ul class="srows">${rows}</ul></div>${detail(K, S)}</div>`;
}
// 右：えらんだ 会社を 見て 決める。倍率の チップ（1 は ふつう・2〜10 は レバレッジ）で 買う・売る 持ち分を えらぶ
const xOf = (S) => (LEV.x.includes(S.sx) ? S.sx : 1);
const posOf = (K, co, x) => lvOf(K, co).find((p) => p.x === x) || null;
const sellN = (K, co, x) => (x > 1 ? (posOf(K, co, x) || { n: 0 }).n : K.mine.h[co] || 0);   // えらんだ 倍率で 売れる 数
const kOf = (x, S) => Math.max(1, Math.min(ST.cap, Math.floor(S.sn) || minShares(x.p)));
function detail(K, S, credits = S.credits || 0) {
  const x = K.list.find((y) => y.co === S.sco) || K.list[0], c = CO[x.co], n = K.mine.h[x.co] || 0, cost = K.mine.c[x.co] || 0;
  const mn = minShares(x.p), k = kOf(x, S), gain = n ? Math.floor(n * x.p * (1 - ST.fee)) - cost : 0, xx = xOf(S), sn = sellN(K, x.co, xx), mx = maxBuy(K, x, xx, credits);
  const ps = lvOf(K, x.co);
  return `<aside class="sdet" id="sdet"><div class="hd"><span class="kd">${x.co}</span><h3>${c.name}</h3><small>${GROUPS[c.g].name}</small></div>
    <p class="big"><b>${p1(x.p)}</b>${chg(x)}<small>24 時間</small></p>
    <div class="cw">${spark(x.hist, 300, 90, true)}<span class="lo">7 日の 値　${p1(Math.min(...(x.hist.length ? x.hist : [x.p])))}〜${p1(Math.max(...(x.hist.length ? x.hist : [x.p])))}</span></div>
    <ul class="kv">${n ? `<li><span>保有</span><b>${fmt(n)}</b></li><li><span>売ると</span><b>${fmt(n * x.p * (1 - ST.fee))}<em class="${gain > 0 ? "up" : gain < 0 ? "dn" : ""}">${sign(gain)}</em></b></li>` : ""}
      <li><span>1 トークンの 配当</span><b>${x.div ? `${x.div} クレジット` : "─"}${(n + lvN(K, x.co)) && x.div ? `<em>保有分で ${divMine((n + lvN(K, x.co)) * x.div)}</em>` : ""}</b></li></ul>
    ${ps.length ? `<ul class="lvp">${ps.map((p) => lvRow(p, x, xx)).join("")}</ul>` : ""}
    ${reqBox(x.co, c, S.bzq)}
    <div class="xsel"><span class="lb">倍率</span>${LEV.x.map((v) => `<button class="chip" data-sx="${v}" aria-pressed="${xx === v}">${v} 倍</button>`).join("")}</div>
    <div class="trade"><label>数 <input id="sk-n" type="number" min="1" max="${ST.cap}" step="1" value="${k}" inputmode="numeric"></label><button class="chip" data-sset="${mn}">最小 ${fmt(mn)}</button>${mx > mn ? `<button class="chip" data-sset="${mx}">最大 ${fmt(mx)}</button>` : ""}${sn ? `<button class="chip" data-sset="${sn}">ぜんぶ ${fmt(sn)}</button>` : ""}</div>
    <p class="est" id="sk-est">${est(x, n, k, credits, K, xx)}</p>
    <div class="go"><button class="btn" data-sbuy="${x.co}" ${buyWhy(x, n, k, credits, K, xx) ? "disabled" : ""}>買う</button><button class="btn ghost" data-ssell="${x.co}" ${sn >= k ? "" : "disabled"}>売る</button></div>
    ${buyWhy(x, n, k, credits, K, xx) ? `<p class="why">${buyWhy(x, n, k, credits, K, xx)}</p>` : ""}
    ${xx > 1 || ps.length ? `<p class="lvn">基準より 下がると 毎晩 ${ST.divHour}:00 に 証拠金から 引かれる（足りなければ クレジット → 借金）</p>` : ""}</aside>`;
}
// レバレッジの 持ち分 1 行（押すと その 倍率を えらぶ）：倍率・数・証拠金の 残り・基準・いまの 値との 差
function lvRow(p, x, xx) {
  const d = Math.round(p.n * (x.p - p.b));
  return `<li><button class="lvr" data-sx="${p.x}" aria-pressed="${xx === p.x}"><span class="xb">${p.x} 倍 ×${fmt(p.n)}</span><span class="lb2">基準 ${p1(p.b)}<em class="${d > 0 ? "up" : d < 0 ? "dn" : ""}">${sign(d)}</em></span><span class="lm">証拠金の 残り <b>${fmt(p.m)}</b></span></button></li>`;
}
// サンプルの 依頼（2026-11-27 鹿さんの カード：会社 12 社が 1 つずつ。名物か ★3 以上を 1 こ・納める 値段の 2 倍・グループの 好感度）。bzq は 門番の bzReqView
function reqBox(co, c, bzq) {
  const q = (bzq || []).find((y) => y.kind === "c" && y.who === co); if (!q) return "";
  const k = q.cand[0];
  return `<div class="sreq"><span class="lb">サンプルの 依頼（今日）</span><b>${q.name}${q.star ? ` ★${q.star} 以上` : ""}</b><small>${q.line}${q.star ? "・鑑定した 物" : "・★は 問わない"}　ごほうび：納める 値段の 2 倍・${GROUPS[c.g].name}の 好感度 ＋${q.aff}（ほかの 2 つは その 半分ずつ 下がる）</small>${q.done ? `<span class="ok">納めた</span>` : k ? `<button class="btn" data-creq="${q.key}" data-ruid="${k.uid}">納める（${fmt(k.pay)} クレジット）</button>` : `<span class="no">持って いない（ボーダーゾーンで 探す）</span>`}</div>`;
}
const reqLeft = (bzq) => (bzq || []).filter((y) => y.kind === "c" && !y.done).length;
const buyCost = (x, k, xx = 1) => (xx > 1 ? levBuy(x.p, k, xx).cost : Math.ceil(k * x.p * (1 + ST.fee)));
// いまの クレジットと 1 社 1,000 の 上限（レバレッジの 分と 合わせて）で 買える いちばん 多い 数
function maxBuy(K, x, xx, credits) {
  const room = Math.min(ST.cap - (K.mine.h[x.co] || 0) - lvN(K, x.co), ST.shares - x.held);
  let k = Math.max(0, Math.min(room, Math.floor(credits / (x.p * (1 / xx + ST.fee)))));
  while (k > 0 && buyCost(x, k, xx) > credits) k--;
  return k;
}
function buyWhy(x, n, k, credits, K, xx = 1) {
  const all = n + (K ? lvN(K, x.co) : 0);
  if (all + k > ST.cap) return all > n ? `1 社 ${fmt(ST.cap)} トークンまで（レバレッジの 分と 合わせて。いま ${fmt(all)}）` : `1 社 ${fmt(ST.cap)} トークンまで（いま ${fmt(n)}）`;
  if (x.held + k > ST.shares) return `売りに 出て いる トークンが 足りない（あと ${fmt(ST.shares - x.held)}）`;
  if (k * x.p < ST.minBuy) return `${fmt(ST.minBuy)} クレジットから（いまの 値で ${fmt(minShares(x.p))} トークン〜）`;
  if (buyCost(x, k, xx) > credits) return `足りない：クレジット あと ${fmt(buyCost(x, k, xx) - credits)}`;
  return "";
}
// 見積り：ふつうは 買う・売る 額。レバレッジは 払う 証拠金 ＋ 手数料 と、その 持ち分を 売った ときの 返り（マイナスは 引かれる）
export const est = (x, n, k, credits, K, xx = 1) => {
  if (xx > 1) {
    const c = levBuy(x.p, k, xx), P = K ? posOf(K, x.co, xx) : null, back = P && P.n >= k ? levSell(P, k, x.p).back : null;
    return `買う：証拠金 <span class="c">${fmt(c.m)}</span> ＋ 手数料 <span class="c">${fmt(c.fee)}</span>${back != null ? `　売る：${back < 0 ? `引かれる <span class="ng">${fmt(-back)}</span>` : `およそ <span class="c">${fmt(back)}</span>`}` : ""}<small>（${fmt(Math.round(k * x.p))} クレジット分を ${xx} 倍で）</small>`;
  }
  return `買う：およそ <span class="c">${fmt(buyCost(x, k))}</span>${n >= k ? `　売る：およそ <span class="c">${fmt(k * x.p * (1 - ST.fee))}</span>` : ""}<small>（手数料 ${ST.fee * 100}% こみ）</small>`;
};
// 数を かえた とき（描きなおさずに 下の 字と ボタンだけ）
export function stockInput(K, S, credits) {
  const x = K.list.find((y) => y.co === S.sco) || K.list[0], n = K.mine.h[x.co] || 0, k = kOf(x, S), xx = xOf(S), w = buyWhy(x, n, k, credits, K, xx);
  document.getElementById("sk-est").innerHTML = est(x, n, k, credits, K, xx);
  document.querySelector("[data-sbuy]").disabled = !!w; document.querySelector("[data-ssell]").disabled = sellN(K, x.co, xx) < k;
  const old = document.querySelector("#sdet .why"); if (old) old.remove(); if (w) document.querySelector("#sdet .go").insertAdjacentHTML("afterend", `<p class="why">${w}</p>`);
}

function mineTab(K, S) {
  const L = K.list.filter((x) => (K.mine.h[x.co] || 0) > 0), PL = lvAll(K).map((p) => ({ p, x: K.list.find((y) => y.co === p.co) })).filter((r) => r.x);
  const ls = K.mine.last, last = ls ? `<p class="note">前の 配当 <span class="c">${fmt(ls.cr)} クレジット</span>（${ls.day.slice(5).replace("-", "/")} ${ST.divHour}:00）${ls.loss ? `・値の 下がりで 引かれた <span class="ng">${fmt(ls.loss)}</span>` : ""}・これまで <span class="c">${fmt(K.mine.got)} クレジット</span></p>` : "";
  if (!L.length && !PL.length) return `<p class="say">まだ トークンを 持って いない。「一覧」で えらんで 買える</p>${last}`;
  let tot = 0, tc = 0;
  const rows = L.map((x) => { const n = K.mine.h[x.co], v = Math.floor(n * x.p * (1 - ST.fee)), g = v - (K.mine.c[x.co] || 0); tot += v; tc += K.mine.c[x.co] || 0;
    return `<li><button class="srow own" data-sco="${x.co}" data-sx="1" data-stab="list"><span class="kd">${x.co}</span><span class="nm">${CO[x.co].name}<small>保有 ${fmt(n)}</small></span><span class="px">${p1(x.p)}</span>${chg(x)}<span class="gv">${fmt(v)}<em class="${g > 0 ? "up" : g < 0 ? "dn" : ""}">${sign(g)}</em></span></button></li>`; }).join("");
  // レバレッジの 持ち分：売ると 返る 額（マイナスは 引かれる）・基準との 差
  const lrows = PL.map(({ p, x }) => { const v = levSell(p, p.n, x.p).back, g = Math.round(p.n * (x.p - p.b)); tot += v; tc += v - g;
    return `<li><button class="srow own" data-sco="${x.co}" data-sx="${p.x}" data-stab="list"><span class="kd">${x.co}</span><span class="nm">${CO[x.co].name}<small class="xs">${p.x} 倍 ×${fmt(p.n)}</small></span><span class="px">${p1(x.p)}</span>${chg(x)}<span class="gv">${v < 0 ? `<span class="ng">−${fmt(-v)}</span>` : fmt(v)}<em class="${g > 0 ? "up" : g < 0 ? "dn" : ""}">${sign(g)}</em></span></button></li>`; }).join("");
  return `<p class="sum">売ると <b>${fmt(tot)}</b><em class="${tot - tc > 0 ? "up" : tot - tc < 0 ? "dn" : ""}">${sign(tot - tc)}</em></p><ul class="srows">${rows}${lrows ? `<li class="gh">レバレッジ</li>${lrows}` : ""}</ul>${last}`;
}
function newsTab(K) {
  if (!K.news.length) return `<p class="say">まだ ニュースは ない</p>`;
  return `<ul class="news">${K.news.map((n) => `<li class="${K.now - n.at < 864e5 ? "fresh" : ""}"><time>${when(n.at)}</time><span class="kd">${n.co}</span><span>${newsText(n)}</span></li>`).join("")}</ul>`;
}

// さいごの 夜に 証拠金で 足りず クレジット（と 借金）から 引いた とき（/api/me の stock.pull { day, cr, debt }）。前の 夜の 分だけ 出す
function pullLine(K, P) {
  const ls = K.mine && K.mine.last; if (!P || !P.cr || !ls || ls.day !== P.day) return "";
  return `<p class="pullw">${P.day.slice(5).replace("-", "/")} の 夜：値が 下がり、証拠金で 足りない <b>${fmt(P.cr)}</b> を クレジットから 引いた${P.debt ? `（うち 借金 <b>${fmt(P.debt)}</b>）` : ""}</p>`;
}
// 右の 窓 ぜんぶ。K：stock.view の 答え（なければ 読みこみ中）・S：deeplink.html の 状態（stab・sg・ssort・sco・sn・sx 倍率・credits・pull）
export function stockPane(K, S) {
  const head = (right) => `<header class="who stk"><span class="cam" aria-hidden="true"><span class="emo">▲</span></span><div><h2>トークン</h2><p>${STOCKS.length} 社の 取引所</p></div><div class="rep">${right}</div></header>`;
  if (!K) return head("") + `<p class="say">取引所に つないで います …</p>`;
  if (K.lock || K.err) return head("") + `<p class="say">${K.why || "取引所に つながらない"}</p>`;
  const left = Math.max(0, K.nextDiv - Date.now()), hh = Math.floor(left / 3600e3), mm = Math.floor((left % 3600e3) / 60e3);
  const nn = newsNew(K), hn = heldN(K);
  return head(`つぎの 配当まで <b>${hh}:${String(mm).padStart(2, "0")}</b>`) + pullLine(K, S.pull) +
    `<div class="tabs" role="tablist"><button role="tab" data-stab="list" aria-selected="${S.stab === "list"}">一覧 ${K.list.length}</button><button role="tab" data-stab="mine" aria-selected="${S.stab === "mine"}">保有 ${hn}</button><button role="tab" data-stab="news" aria-selected="${S.stab === "news"}">ニュース${nn ? ` <span class="new">●${nn}</span>` : ""}</button></div>` +
    (S.stab === "mine" ? mineTab(K, S) : S.stab === "news" ? newsTab(K) : listTab(K, S));
}
