// 英語の 辞書：闘技場（arena）・戦いの 絵（battle-view.js）・戦いの 記録と ガンビットの 条件（battle-sim.js）・部屋の 決まり（lounge-rules.js）
// 書き方は lounge-en-dict.js の 上を 見る（数字は #、名前が 入る 文は RULES）
const P = (p, s) => p(s) || s;
const n1 = (n, one, many) => (n === "1" ? `1 ${one}` : `${n} ${many}`);

export const WORDS = {
  "まだ 相手が いない（開いた 人が 相手に なる）": "No opponents yet (players who open it become opponents)",   // 2026-11-05
  // ---- 闘技場（arena.html） ----
  "デュエル": "Duel", "トーナメント": "Tournament", "記録": "Log", "きょうは もらった": "Claimed today", "ごほうび なし": "No reward", "挑む": "Challenge", "ごほうび あと": "Rewards left",
  "きょう あと": "Today:", "回 戦える": "fights left", "入れかえ": "Shuffle", "まだ 相手が いない": "No opponents yet", "Orbit Arena を 開いた 人が 相手に なる": "People who open the Orbit Arena become opponents",
  "結果だけ 見る": "Skip to result", "勝負あり": "Decided", "もどる": "Back", "ごほうびは なし（きょうの 分は もらった）": "No reward (already claimed today)", "何も へらない": "You lose nothing",
  "つぎの 相手へ": "Next opponent", "下克上！": "Upset!", "勝ち！": "Victory!", "負け…": "Defeat…", "見る": "Watch", "優勝！": "Champion!", "準優勝！": "Runner-up!", "ベスト 4！": "Top 4!",
  "参加": "Entry", "きょうの 大会": "Today's tournament", "あと": "left", "人": "people", "優勝": "Champion", "準優勝": "Runner-up", "ベスト 4": "Top 4", "参加を やめる": "Withdraw", "参加する": "Enter",
  "前の 大会": "Last tournament", "試合中…": "Match in progress…", "守った": "Defended", "やられた": "Lost", "派遣先": "Expedition", "留守の あいだ": "While you were away", "まだ 記録が ない": "No records yet",
  "さがして います…": "Searching…", "相手を よんで います…": "Calling the opponent…", "よんで います…": "Calling…", "申しこんで います…": "Entering…", "とりけして います…": "Withdrawing…",
  "参加を やめました": "Withdrew", "いまは Orbit Arena に つながらない": "Can't reach the Orbit Arena right now", "その 戦いは もう ない": "That battle is gone",
  // モンスターの 闘技場（2026-11-23）
  "モンスター": "Monsters", "大会": "Tournament", "試す": "Try out", "代表を えらぶ": "Choose a champion", "代表に しました": "Set as your champion",
  "代表の 子を えらぶと デュエルと 大会に 出られる": "Choose a champion to enter duels and tournaments", "なかまが まだ いない（捕まえると 出られる）": "No monsters yet (catch some to join)",
  "強さ順": "By power", "＋値順": "By +value", "格下": "Weaker", "同じくらい": "Even", "格上": "Stronger", "始める": "Start", "戦って います…": "Battling…", "えらびなおす": "Choose again", "えらんで います…": "Choosing…",
  "決勝": "Final", "準決勝": "Semifinal", "準々決勝": "Quarterfinal", "まだ 相手が いない（代表を えらんだ 人が 相手に なる）": "No opponents yet (players who choose a champion become opponents)",
  "さきに 代表の 子を えらんで": "Choose a champion first", "その 子は なかまに いない": "That monster isn't in your team", "その 子は 復活待ち": "That monster is waiting to be revived",
  "なかまに いない 子が いる": "Some of them aren't in your team", "復活待ちの 子が いる": "Some of them are waiting to be revived", "戦う 子": "Fighters",
  // 3 体の 勝ち抜き（2026-11-24）
  "# 体を えらぶと 勝ち抜きの デュエルと 大会に 出られる": "Choose # monsters to enter gauntlet duels and tournaments", "なかまが # 体 いると 出られる": "You need # monsters to enter",
  "# 体を えらぶ": "Choose # monsters", "押した 順に 出る": "They fight in the order you tap", "決める": "Set", "# 体を 決めました": "Team of # set", "# 体まで（外してから えらぶ）": "Up to # (remove one first)",
  "この 戦を とばす": "Skip this bout", "第 # 戦": "Bout #", "# 戦の 勝ち抜き": "Gauntlet of # bouts", "（押した 順に # 体ずつ チーム）": "(teams of # in the order you tap)", "# チーム": "# teams", "チーム #": "Team #",
  "まだ 相手が いない（# 体を えらんだ 人が 相手に なる）": "No opponents yet (players who choose # monsters become opponents)", "さきに # 体を えらんで": "Choose # monsters first",
  "出す 数（# 体｜# 体）": "Team size (#1 or #2)", "チーム": "team", "#:# から": "from #1:#2",
  // 格付け・LINKERS の 契約（2026-11-11）
  "格付け": "Rank", "LINKERS の 格付け": "LINKERS rank", "まだ だれも 戦って いない": "Nobody has fought yet", "#点": "# pts", "毎週 月曜に 点が 1 割 へる": "Points shrink by 10% every Monday",
  "契約中": "Under contract", "1 勝ごと": "Per win", "これまで": "So far", "ファイトマネー": "Fight money", "会社からの 申しこみ": "Company offers", "契約する": "Sign", "LINKERS の 契約": "LINKERS contract",
  "格付けが C に なると 会社から 申しこみが 来る": "Reach rank C and companies will make offers", "格付けが C に なると 会社から 申しこみが 来る（Orbit Arena で 勝つ）": "Reach rank C and companies will make offers (win in the Orbit Arena)",
  "契約して います…": "Signing…", "いまの 契約が 終わってから（1 社だけ）": "Wait until your current contract ends (one company at a time)", "その 会社からの 申しこみは ない": "No offer from that company",
  // ---- 戦いの 絵（battle-view.js） ----
  "ミス": "Miss", "浄化": "Cleanse", "はじけた": "Popped", "オート": "Auto", "▲バフ": "▲Buff", "がんばり": "Grit", "8 ターンで決着せず": "No result in 8 turns", "勝負あり！": "It's decided!",
  "（30 ターンでも決着せず・HP の割合）": "(no result in 30 turns · decided by HP %)",
  // ---- ガンビットの 条件（battle-sim.js） ----
  "自分にデバフがある": "I have a debuff", "自分にバフがない": "I have no buffs", "相手にバフがある": "Foe has a buff", "相手が前の番にイタズラをした": "Foe used a prank last turn", "相手の方が強い": "Foe is stronger",
  // 戦いの 記録
  "おさえこみ": "Pin", "ひび": "Cracks", "凍っていて動けない": "is frozen and can't move", "バナナの皮で転んだ！": "slipped on a banana peel!", "気絶している": "is stunned", "寝ている": "is asleep",
  "しびれて動けない": "is numb and can't move", "おさえこんでいる": "is pinning", "おさえこまれて動けない": "is pinned and can't move", "転ばなかった": "didn't slip", "平気だった": "was fine",
  // ---- 部屋の 決まり（lounge-rules.js） ----
  "置き方の 形が ちがう": "The layout is invalid", "知らない 家具": "Unknown furniture",
};

const FX = (p, s) => p(s);   // 状態の 名前
export const RULES = [
  // 闘技場
  [/^([\d,]+) クレジット・好感度 ＋1（1 日 5 まで）$/, (m) => `${n1(m[1], "credit", "credits")} · standing +1 (up to 5 a day)`],
  [/^(.+) の 相棒$/, (m) => `${m[1]}'s partner`], [/^きょうは もう (\d+) 回 戦った（あした また）$/, (m) => `Already fought ${m[1]} times today (come back tomorrow)`],
  [/^クレジット(.*)$/, (m, p) => `Credits${m[1] ? " " + P(p, m[1]) : ""}`], [/^（(.+)に 勝った）$/, (m) => `(beat ${m[1]})`], [/^(.+)から 見る$/, (m, p) => `Watch from ${P(p, m[1])}`],
  [/^([\d,]+) クレジット(.*)$/, (m, p) => `${n1(m[1], "credit", "credits")}${m[2] ? " " + P(p, m[2]) : ""}`],
  [/^／ (\d+) 人から ひらく（(\d+) 人まで）$/, (m) => `/ starts at ${m[1]} (max ${m[2]})`], [/^(\d+) 人 そろわず 中止$/, (m) => `Cancelled: fewer than ${m[1]} entrants`],
  [/^(\d+) 分前$/, (m) => `${m[1]} min ago`], [/^(\d+) 日前$/, (m) => `${n1(m[1], "day", "days")} ago`], [/^(\d+) 時間前$/, (m) => `${m[1]} h ago`],
  [/^(.+) の (.+)に$/, (m, p) => `vs ${m[1]}'s ${P(p, m[2])}:`], [/^(.+) の (.+)が 来た →$/, (m, p) => `${m[1]}'s ${P(p, m[2])} came →`],
  [/^(.+)で (.+) の (.+)と ばったり →(?: (勝った|負けた))?$/, (m, p) => `Ran into ${m[2]}'s ${P(p, m[3])} in ${P(p, m[1])} →${m[4] ? (m[4] === "勝った" ? " Won" : " Lost") : ""}`],
  [/^戦った ([\d,]+) 人の 中で$/, (m) => `Among ${m[1]} fighters`], [/^([SABC]) 上 (\d+)%$/, (m) => `${m[1]} top ${m[2]}%`], [/^D のこり$/, () => "D rest"],
  [/^勝ち ＋(\d+)・負け −(\d+)（デュエル・大会）$/, (m) => `Win +${m[1]} · loss −${m[2]} (duels and tournaments)`], [/^あと (\d+) 日$/, (m) => `${n1(m[1], "day", "days")} left`],
  [/^([\d,]+) 勝・([\d,]+) クレジット$/, (m) => `${m[1]} wins · ${n1(m[2], "credit", "credits")}`],
  [/^(\d+) 社だけ・(\d+) 日$/, (m) => `One company · ${n1(m[2], "day", "days")}`], [/^(SVA|ハルモニア|TCU)・1 勝 ([\d,]+) クレジット$/, (m) => `${m[1] === "ハルモニア" ? "Harmonia" : m[1]} · ${n1(m[2], "credit", "credits")} per win`],
  [/^契約しました（(\d+) 日）$/, (m) => `Signed (${n1(m[1], "day", "days")})`],
  [/^(Lv)?(\d+) で 勝ち抜き$/, (m) => `${m[1] ? "Lv" : ""}${m[2]} gauntlet`], [/^(.+) の チーム$/, (m, p) => `${P(p, m[1])}'s team`],   // 3 体の 勝ち抜き（2026-11-24）
  [/^(.+?)：(.+) VS (.+) → (.+?) ?の 勝ち（(\d+) 戦）$/, (m, p) => `${P(p, m[1])}: ${P(p, m[2])} vs ${P(p, m[3])} → ${P(p, m[4])} wins (${n1(m[5], "bout", "bouts")})`],
  [/^(Lv)?(\d+) で 戦う$/, (m) => `${m[1] ? "Lv" : ""}${m[2]} in battle`], [/^(.+) の 代表$/, (m) => `${m[1]}'s champion`], [/^\/ (\d+) 体$/, (m) => `/ ${m[1]}`], [/^優勝！ (.+)$/, (m, p) => `Champion! ${P(p, m[1])}`],   // モンスター（2026-11-23）
  [/^なかまが (\d+) 体 いると 試せる（いま (\d+) 体）$/, (m) => `You need ${m[1]} monsters to try this (you have ${m[2]})`], [/^(\d+) 体まで（外すか 数を かえる）$/, (m) => `Up to ${m[1]} (remove one or change the size)`],
  [/^([\d・]+) 体 えらんで$/, (m) => `Choose ${m[1].replace(/・/g, ", ")} monsters`], [/^(.+)は 出かけて いる（帰ってから 戦える）$/, (m) => `${m[1]} is out (can fight after returning)`],

  [/^契約 ＋([\d,]+)・格付け ([SABCD])（([\d,]+) 点）$/, (m) => `Contract +${m[1]} · Rank ${m[2]} (${m[3]} pts)`], [/^契約 ＋([\d,]+)$/, (m) => `Contract +${m[1]}`], [/^格付け ([SABCD])（([\d,]+) 点）$/, (m) => `Rank ${m[1]} (${m[2]} pts)`],
  [/^(\d+) 勝 (\d+) 敗$/, (m) => `${m[1]}W ${m[2]}L`], [/^(.+) → (.+) の 勝ち$/, (m, p) => `${P(p, m[1])} → ${P(p, m[2])} wins`], [/^参加しました（きょう (\d+):(\d\d)）$/, (m) => `Entered (today ${m[1]}:${m[2]} JST)`],
  // 戦いの 絵
  [/^デバフ (\d+) つ はじけた！$/, (m) => `${m[1]} debuffs popped!`], [/^ターン (\d+) は計算で進めた$/, (m) => `Turn ${m[1]} was simulated`],
  [/^(.+) の勝ち(.*)$/, (m, p) => `${P(p, m[1])} wins${m[2] ? " " + P(p, m[2]) : ""}`], [/^（(\d+) ターン目で決着）$/, (m) => `(decided on turn ${m[1]})`],
  // ガンビットの 条件
  [/^(自分|相手)の HP が (\d+)% より(少ない|多い)$/, (m) => `${m[1] === "自分" ? "My" : "Foe"} HP ${m[3] === "少ない" ? "below" : "above"} ${m[2]}%`],
  [/^(自分|相手)の MP が (\d+) (以上|より少ない)$/, (m) => `${m[1] === "自分" ? "My" : "Foe"} MP ${m[3] === "以上" ? `${m[2]} or more` : `below ${m[2]}`}`],
  // 詳しい ガンビットの 条件（2026-11-27）
  [/^(自分|相手)の (.+)の 量が (\d+) (以上|より少ない)$/, (m, p) => p(m[2]) && `${m[1] === "自分" ? "My" : "Foe"} ${p(m[2])} amount ${m[4] === "以上" ? `${m[3]} or more` : `below ${m[3]}`}`],
  [/^(自分|相手)の (.+)の 残りが (\d+) ターン (以上|より少ない)$/, (m, p) => p(m[2]) && `${m[1] === "自分" ? "My" : "Foe"} ${p(m[2])}: ${m[4] === "以上" ? `${m[3]} or more turns left` : `fewer than ${m[3]} turns left`}`],
  [/^(自分|相手)の (バフ|デバフ)が (\d+) つ(以上|より少ない)$/, (m) => `${m[1] === "自分" ? "My" : "Foe"} ${m[2] === "バフ" ? "buffs" : "debuffs"}: ${m[4] === "以上" ? `${m[3]} or more` : `fewer than ${m[3]}`}`],
  [/^(自分|相手)の ([^ ]+)が (\d+) (以上|より少ない)$/, (m, p) => p(m[2]) && `${m[1] === "自分" ? "My" : "Foe"} ${p(m[2])} ${m[4] === "以上" ? `${m[3]} or more` : `below ${m[3]}`}`],
  [/^相手のデバフが (\d+) つ以上$/, (m) => `Foe has ${m[1]}+ debuffs`],
  [/^(相手|自分)が(.+?)(でない)?$/, (m, p) => FX(p, m[2]) && `${m[1] === "相手" ? (m[3] ? "Foe doesn't have" : "Foe has") : m[3] ? "I don't have" : "I have"} ${FX(p, m[2])}`],
  // 戦いの 記録（「名前 の 技！ 相手 に 22（会心！） HP +5」）
  [/^(.+?) の (.+?)！(?: (.+?) に ([\d +]+?)(（会心！）)?| (.+?) はよけた)?(?: HP \+(\d+))?$/, (m, p) => { const sk = p(m[2]); if (!sk) return null;
    return `${P(p, m[1])} used ${sk}!${m[3] ? ` ${m[4]} to ${P(p, m[3])}${m[5] ? " (crit!)" : ""}` : m[6] ? ` ${P(p, m[6])} dodged` : ""}${m[7] ? ` HP +${m[7]}` : ""}`; }],
  [/^(.+) に(.+)は効かない$/, (m, p) => FX(p, m[2]) && `${FX(p, m[2])} has no effect on ${P(p, m[1])}`], [/^(.+) は(.+)に ならない$/, (m, p) => FX(p, m[2]) && `${P(p, m[1])} can't get ${FX(p, m[2])}`],
  [/^(.+) は免疫で(.+)を防いだ$/, (m, p) => FX(p, m[2]) && `${P(p, m[1])}'s Immunity blocked ${FX(p, m[2])}`], [/^(.+) は(.+)を防いだ$/, (m, p) => FX(p, m[2]) && `${P(p, m[1])} blocked ${FX(p, m[2])}`],
  [/^(.+) は(.+)に強い$/, (m, p) => FX(p, m[2]) && `${P(p, m[1])} resists ${FX(p, m[2])}`], [/^(.+)と打ち消しあった$/, (m, p) => FX(p, m[1]) && `Canceled out with ${FX(p, m[1])}`],
  [/^(.+)が消えた$/, (m, p) => FX(p, m[1]) && `${FX(p, m[1])} wore off`], [/^凍傷がしみて (\d+)$/, (m) => `Frostbite stings: ${m[1]}`],
  [/^(.+) は 気つけ薬で (.+)を 防いだ$/, (m, p) => p(m[2]) && `${P(p, m[1])} blocked ${p(m[2])} with Smelling Salts`], [/^(.+) は 起こし薬で 立ち上がった$/, (m, p) => `${P(p, m[1])} got back up with a Wake-up Draught`],   // 派遣の 道具
  [/^(.+) は輪廻で踏みとどまった！$/, (m, p) => `${P(p, m[1])} hung on thanks to Rebirth!`], [/^(.+) は輪廻で復活した！$/, (m, p) => `${P(p, m[1])} revived thanks to Rebirth!`], [/^(.+) が (.+) の 身代わりに なった$/, (m, p) => `${P(p, m[1])} took the hit for ${P(p, m[2])}`], [/^(.+) はあきらめない！ 立ち上がった$/, (m, p) => `${P(p, m[1])} never gives up! Got back up`],
  [/^腐敗で (\d+) のダメージに変わった$/, (m) => `Rot turned it into ${m[1]} damage`], [/^(.+) は幻影でかわした$/, (m, p) => `${P(p, m[1])} dodged with Mirage`], [/^(.+) のバリアが防いだ$/, (m, p) => `${P(p, m[1])}'s Barrier blocked it`],
  [/^(.+) に ひびが 入った（会心の 分 (\d+) は あとから）$/, (m, p) => `${P(p, m[1])} cracked (${m[2]} crit damage comes later)`], [/^(.+) の凍結がとけて (\d+)$/, (m, p) => `${P(p, m[1])} thawed out: ${m[2]}`],
  [/^(.+) は目をさました$/, (m, p) => `${P(p, m[1])} woke up`], [/^(.+) のカウンター！ (\d+) 返した$/, (m, p) => `${P(p, m[1])} countered! Returned ${m[2]}`], [/^(.+) の 棘！ (\d+) 返した$/, (m, p) => `${P(p, m[1])}'s thorns! Returned ${m[2]}`], [/^(.+) は 棘を (\d+) 回収した$/, (m, p) => `${P(p, m[1])} recovered ${m[2]} Thorns`],
  [/^(.+) は(.+)になった$/, (m, p) => FX(p, m[2]) && `${P(p, m[1])} → ${FX(p, m[2])}`], [/^(.+) は混乱して自分に使った$/, (m, p) => `${P(p, m[1])} is confused and used it on itself`],
  [/^(.+) はよけた$/, (m, p) => `${P(p, m[1])} dodged`], [/^デバフが (\d+) つ はじけた！$/, (m) => `${m[1]} debuffs popped!`], [/^(.+)がはじけた！$/, (m, p) => FX(p, m[1]) && `${FX(p, m[1])} popped!`],
  [/^残りの(.+)が一度に回って (\d+)$/, (m, p) => FX(p, m[1]) && `The remaining ${FX(p, m[1])} hit all at once: ${m[2]}`], [/^(.+) はくやしがって (\d+) のダメージ$/, (m, p) => `${P(p, m[1])} got jealous and took ${m[2]} damage`],
  [/^(.+) のデバフが消えた$/, (m, p) => `${P(p, m[1])}'s debuffs were cleared`], [/^(.+) のバフが消えた$/, (m, p) => `${P(p, m[1])}'s buffs were removed`],
  [/^(.+) の MP が (\d+) 減った$/, (m, p) => `${P(p, m[1])} lost ${m[2]} MP`], [/^(.+) はふりほどいた$/, (m, p) => `${P(p, m[1])} broke free`],
  [/^(.+) は (.+)$/, (m, p) => p(m[2]) && `${P(p, m[1])} ${p(m[2])}`], [/^(.+) は(転ばなかった|平気だった)$/, (m, p) => `${P(p, m[1])} ${p(m[2])}`],
  // 部屋の 決まり
  [/^(.+)を 持って いる 数より 多い$/, (m, p) => p(m[1]) && `More ${p(m[1])} than you own`], [/^(.+)が ほかの 物と かさなる$/, (m, p) => p(m[1]) && `The ${p(m[1])} overlaps something else`],
  [/^(.+)は しまえない$/, (m, p) => p(m[1]) && `The ${p(m[1])} can't be put away`],
];
