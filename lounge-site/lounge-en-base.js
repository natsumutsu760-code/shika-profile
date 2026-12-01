// 英語の 辞書：装備（equip・att-panel）・地下の 隠れ家（hideout・hideout-room）・作業台 bench・工房 workshop・畑と 坑道 farm・おやつ工房（snack-craft）
// 書き方は lounge-en-dict.js の 上を 見る（数字は #、名前が 入る 文は RULES）
const P = (p, s) => p(s) || s;
const n1 = (n, one, many) => (n === "1" ? `1 ${one}` : `${n} ${many}`);

export const WORDS = {
  // 石炭を くべる（工房の 炉。2026-11-11）
  "石炭を くべる": "Add coal", "# こで # 分 早く・持って いる # こ": "#1 = #2 min sooner · you have #3", "# こで # 時間 早く・持って いる # こ": "#1 = #2 h sooner · you have #3", "# こ（ぜんぶ できる）": "# (finishes all)", "石炭は 坑道か ドルン鉱業（DEEP LINK/: の 窓口）で": "Get coal from the mine or Dorn Mining (DEEP LINK/: desks)",
  // 燃料（2026-11-11：薪・石炭・石油）
  "燃料を くべる": "Add fuel", "燃料は 坑道・工房の 加工・ドルン鉱業（DEEP LINK/: の 窓口）で": "Get fuel from the mine, Workshop processing, or Dorn Mining (DEEP LINK/: desks)", "原油は くべられない（工房の 加工で 石油に する）": "Crude oil can't be burned (refine it into petroleum in the Workshop)", "くべる 物を えらんで": "Choose what to add",
  "品質なし": "Unrated", "×#・# こ #": "×#1 · #3 each",   // スタッシュの 売る 小窓（2026-11-07）
  // 素材の 手に入る 所（mat-pop.js。2026-11-05）
  "手に入る 所": "Where to get it", "持って いる #": "You have #", "行く ›": "Go ›", "とじる": "Close", "まだ 手に入る 所の 記録が ない": "No known source yet", "ほか # か所": "# more places",
  "農園": "Farm", "ボーダーゾーン": "Border Zone", "工房の 精錬": "Workshop smelting", "工房の 加工": "Workshop processing", "なかまに 掘らせる": "Send a companion to dig",
  "残骸を 漁る": "Scavenge wreckage", "キャビネットを 漁る": "Scavenge cabinets", "個人ロッカーを 漁る": "Scavenge lockers", "SVA の 施設の 迷宮": "SVA facility mazes", "ハルモニアの 施設の 迷宮": "Harmonia facility mazes",
  "TCU の 施設の 迷宮": "TCU facility mazes", "どこでも まれに": "Rarely, anywhere", "どこでも": "Anywhere", "SVA の 領地": "SVA territory", "ハルモニアの 領地": "Harmonia territory", "TCU の 領地": "TCU territory", "境界": "Borderline",
  "家具 −#%": "Furniture −#%", "育てる": "Grow it", "手に入る 所を 見る": "See where to get it",
  "足りない：パーティの 外の なかま": "Missing: a companion outside your party", "なかまを 見る ›": "See companions ›",   // 2026-11-05
  "閉じる": "Close",   // 作る ポップアップの ×（craft-pop.js。2026-11-05）
  // ---- 装備開発・結晶・スフィア（2026-11-04） ----
  "素材で 引く": "Draw with materials", "工房・同じ 敵の 素材 # こ（同じ 品質）で 空いた 枠に OP を 1 つ": "Workshop · # of one enemy material (same quality) draws 1 OP into an empty slot",
  "品質の 同じ 敵の 素材が # こ そろうと 引ける（★は 素材の 品質）": "Collect # enemy materials of the same quality to draw (★ = material quality)", "引く": "Draw", "使う 素材": "Material to use",
  "開発": "Develop", "島": "Island", "部位": "Slot", "行き先の 順": "By destination", "作れる 順": "Craftable first", "作れる #": "Craftable #", "作業台 Lv# から": "Needs Workbench Lv#",
  "まだ 出て いない 開発 # こ（その 敵の 結晶を 拾うと 出る）": "# designs not found yet (pick up that enemy's crystal to reveal them)", "まだ 出て いない 開発 # こ（作業台の Lv を 上げて、その 素材を どれか # こ 拾うと 出る）": "#1 designs not found yet (raise the Workbench Lv and pick up any one of their materials)", "まだ 開発できる 装備が ない": "No designs to develop yet", "出かけて いる あいだに かえた 物は、つぎの 派遣から（周回は つぎの 回から）": "Changes made while away apply from the next trip (the next run when looping)", "出かけて いる あいだに 振った 分は、つぎの 派遣から（周回は つぎの 回から）": "Points spent while away apply from the next trip (the next run when looping)", "出かけて いる あいだに 育てた 分は、つぎの 派遣から（周回は つぎの 回から）": "Growth while away applies from the next trip (the next run when looping)",
  "まだ 開発できる 装備が ない。派遣で 敵を たおすと 結晶を 落とし、その 敵の 装備が 出てくる": "Nothing to develop yet. Defeat enemies on expeditions to get their crystals and unlock their gear",
  "決まった 能力": "Fixed stats", "効果": "Effect", "OP の 枠": "OP slots", "空いて 出る（スフィアを はめる）": "Come empty (fill them with Spheres)", "使う 結晶の 段": "Crystal grade",
  "開発する": "Develop", "開発して います…": "Developing…", "OP の 枠 #（空き。スフィアを はめる）": "OP slots # (empty — fill them with Spheres)", "左の 一覧から えらぶ": "Pick one from the list",
  "この 装備は 作業台 Lv# から 作れる": "This gear needs Workbench Lv#", "作業台を 上げる": "Upgrade the workbench",
  "スフィア": "Sphere", "空いた 枠": "Empty slots", "・鑑定した スフィア": " · Appraised Spheres", "はめた スフィアは はずせない（抜くのは コア）": "Set Spheres can't be removed (use a core to extract)",
  "もう一度 押すと はめる": "Press again to set", "空いた 枠が ない（スフィアは 空いた 枠に だけ はめる）": "No empty slot (Spheres only go into empty slots)", "この 装備には OP の 枠が ない": "This gear has no OP slots",
  "はめられる スフィアが ない（同じ OP は 2 つ 付けない）": "No Sphere fits (the same OP can't be added twice)", "DEEP LINK/: の ガラク": "Garak in DEEP LINK/:",
  "もう一度 押すと 売る（+#）": "Tap again to sell (+#)", "素材を ぜんぶ 売る": "Sell all materials", "ぜんぶ 売る": "Sell all", "倉庫の その しゅるいが いっぱい：素材を 使うと あく": "That type is full: use materials to make room",   // あずかり箱（2026-11-06）
  "まだ # こ": "# left", "1 こ": "One", "クレジットが 足りないので # こまで": "Not enough credits: up to #",   // スフィアの 鑑定（2026-11-06）
  "スフィアの 鑑定": "Sphere appraisal", "鑑定する": "Appraise", "鑑定して いない スフィアは ない": "No unappraised Spheres", "> 装備の 空いた 枠に はめる": "> Set them into empty gear slots", "鑑定の 結果": "Appraisal results", "# こ（クレジット #）": "#1 (#2 credits)", "まだ # こ（クレジットが 足りない）": "#1 left (not enough credits)",
  "届いた装備・スフィア": "Gear & Spheres received", "中身は DEEP LINK/: の ガラクで 鑑定（空いた OP の 枠に はめる）": "Appraise them with Garak in DEEP LINK/: (set into empty OP slots)",
  "今回は 装備も スフィアも 出なかった（スフィアは 宝箱から まれに。装備は 作業台の「開発」で 作る）": "No gear or Spheres this time (Spheres rarely come from chests; make gear with Develop at the Workbench)",
  // ---- 装備（equip.html） ----
  "アクセ": "Acc", "オフ ハンド": "Off-hand", "★の多い順": "Most ★", "新しい順": "Newest", "（そうび中）": "(equipped)", "装": "G", "ペ": "P", "仲": "C",
  "の 宝箱か": "chests or the", "で 手に 入る": "", "まだ 装備が ない。": "No gear yet.", "出かけて いる あいだは かえられない": "Can't change while out on an expedition",
  "はずす": "Unequip", "つける": "Equip", "もとの強さ": "Base stats", "数は おなじ": "Same numbers", "着ているもの": "Wearing", "持っている装備": "Gear owned", "部位": "Slot",
  "✦ おすすめ装備": "✦ Recommended gear", "まとめて 手放す": "Bulk discard", "自動で 売る": "Auto-sell", "増やす": "Expand", "おすすめ装備": "Recommended gear", "えらんだ装備": "Selected gear",
  "アクセ 1": "Acc 1", "アクセ 2": "Acc 2", "アクセ 3": "Acc 3", "強さの 数字が いちばん 上がる 組み合わせ": "The combo that raises the power number the most",
  "えらび方": "Method", "だれ": "Who", "パーティ 全員": "Whole party", "この 子": "This one", "職業に 合う": "Job fit", "強さ": "Power", "弱点を 補う": "Cover weaknesses",
  "いまが いちばん": "Already the best", "この 装備に する": "Use this gear", "付けて いる 装備からは 抜けない（はずして から）": "Can't extract from equipped gear (unequip it first)",
  "この 装備には OP が ない": "This gear has no OPs", "ブランクコアを 1 つ 使う。抜いた OP は コアに なり、別の 装備に 付けられる": "Uses 1 Blank Core. The extracted OP becomes a core you can put on other gear",
  "もう一度 押すと 抜く（装備は なくなる）": "Tap again to extract (the gear is used up)", "あいて いる 枠に 付ける": "Put in an empty slot", "もう一度 押すと 入れかえ": "Tap again to replace",
  "OP の 枠が いっぱい。はずれた OP は 消える": "OP slots are full. The replaced OP disappears", "この 装備には OP の 枠が ない": "This gear has no OP slots", "コア": "Core", "・コア": " · Core",
  "OP を 抜く": "Extract OP", "コアを 付ける": "Attach core", "玉で 売る": "Sell for balls", "クレジットで 売る": "Sell for credits", "リサイクル": "Recycle",
  "もう一度 押すと 手放す": "Tap again to discard", "手放す": "Discard", "（かくし通路の 素材も 1 こ）": "(plus 1 hidden-passage material)", "この ★ 以下": "This ★ and below", "手放し方": "How to discard",
  "しない": "Off", "もらう 物": "Receive", "派遣で 拾った 物だけ・ミシックなどは 売らない": "Only gear found on expeditions · Mythics and such are never sold",
  "自動で 売るのを やめた": "Auto-sell turned off", "だれの 装備": "Whose gear", "オフ": "Off", "ハンド": "hand",
  // アタッチメント（att-panel.js）
  "かえる": "Change", "付ける": "Attach", "工房で 作る": "Make at the Workshop", "アタッチメント": "Attachments", "アタッチメントを 付けた": "Attachment added", "アタッチメントを はずした": "Attachment removed",
  // おやつ工房（snack-craft.js）
  "なかよし ＋#": "Friendship +#", "# こ 作る": "Make #", "作れるだけ（# こ）": "As many as possible (#)",
  // ---- 地下の 隠れ家（hideout.html・hideout-room.html） ----
  "持っている物": "Inventory", "地下の 隠れ家": "Basement Hideout", "部屋を 見る": "View room", "つくる": "Craft", "派遣": "Trips", "拡張": "Expand", "敵": "Enemies",
  "採取ポイントで 拾う": "Picked up at gathering spots", "かくし通路の 採取ポイントだけ": "Only at hidden-passage gathering spots", "敵が 落とす。品質 1〜5": "Dropped by enemies. Quality 1–5",
  "多い順": "Most", "品質の 高い順": "Highest quality", "スタッシュ": "Stash", "強化": "Upgrade", "預かり箱": "Holding box", "あずかり箱": "Holding box", "上げられる": "Upgradable", "足りない": "Missing",
  "PC：DEEP LINK/: を 開く": "PC: open DEEP LINK/:", "上げられる #": "Upgradable #", "あずかり箱 #": "Holding box #", "預かり箱 #": "Holding box #", "まだ 作っていない": "Not built yet",
  "倉庫の その しゅるいが いっぱい：素材を 使うか 売ると あく": "That type is full in Storage: use or sell materials to make room", "ガラクに 売る": "Sell to Garaku",
  "いっぱい：入らない 分は あずかり箱へ": "Full: what doesn't fit goes to the holding box", "あと # こ 入る": "Room for #", "倉庫の中": "In Storage", "倉庫の 中": "In Storage",
  "# しゅるい": "# types", "1 しゅるい": "Per type:", "こ まで": "max", "いっぱい #": "Full #", "強化できる": "Can upgrade", "うち 箱 #": "# in the box", "うち 箱": "in the box",
  "作業台を つかう": "Use the Workbench", "工房を つかう": "Use the Workshop", "広がった 地下を 見る": "View the expanded basement", "畑を ひらく": "Open the Farm", "坑道を ひらく": "Open the Mine", "おやつを 作る": "Make treats",
  "Lv# まで 見る": "See up to Lv#", "無線機を 作ると Lv# に できる": "Build the Radio to reach Lv#", "Lv# に すると": "At Lv#", "使う物": "Requires", "Lv# に する": "Upgrade to Lv#",
  "地下の 隠れ家。施設が ならぶ うす暗い 部屋（ドラッグで 動かす・ホイールで 寄る／引く）": "The basement hideout. A dim room lined with facilities (drag to move · scroll to zoom in/out)",
  "見る 広さ": "Zoom", "寄る": "Zoom in", "引く": "Zoom out", "施設の 一覧": "Facility list", "全体": "Overview", "施設の しゅるい": "Facility types",
  // ---- 作業台（bench.html） ----
  "装備の木": "Gear tree", "身につける": "Wearables", "手に持つ": "Handhelds", "作れる": "Craftable", "合成できる": "Fusable", "レシピ まだ": "No recipe yet", "作れる・合成できる": "Craftable · Fusable",
  "持っていない": "Not owned", "付きやすい OP": "Likely OPs", "合成・ボスの素材": "Fusion · boss material", "合成": "Fusion", "★ くじ": "★ odds", "素材（くじ）": "Material (random)", "色（くじ）": "Color (random)",
  "8 色の どれか": "One of 8 colors", "作業台が まだ ない": "No Workbench yet", "隠れ家で 作業台を 作る": "Build a Workbench in the Hideout", "合成は 作業台 Lv2 から できる": "Fusion unlocks at Workbench Lv2",
  "（宝箱か 作業台で）": "(from chests or the Workbench)", "レシピは まだ ない。これを 手に入れると 出てくる：": "No recipe yet. It appears once you get:", "合成する": "Fuse", "合成して います…": "Fusing…", "作って います…": "Crafting…",
  "まだ ない": "None yet",
  // ---- 工房（workshop.html） ----
  "作る 物": "Make", "道具・品": "Tools & items", "作れる #": "Craftable #", "品質 # 以上": "Quality #+", "武器に 付ける ›": "Attach to a weapon ›", "派遣の 道具": "Expedition tool", "品": "Item",
  "付く OP": "Possible OPs", "OP の 数": "Number of OPs", "★1〜3 は 1 つ・★4 は 2 つ（作る たびに くじ）": "★1–3 get 1, ★4 gets 2 (random each time)", "工房 Lv# から 作れる": "Unlocks at Workshop Lv#",
  "工房が まだ ない": "No Workshop yet", "隠れ家で 工房を 作る": "Build a Workshop in the Hideout", "作れるだけ": "As many as possible",
  // ---- 坑道（mine.html。前は 畑と 坑道の farm.html） ----
  "# 時間": "# h", "# 分": "# min", "品質 #〜#": "Quality #–#", "あき": "Empty", "とれる": "Ready", "畑が まだ ない": "No Farm yet", "隠れ家で 畑を 作る ›": "Build a Farm in the Hideout ›",
  "とる（# マス）": "Harvest (# plots)", "つぎに とれる：": "Next harvest:", "あと #": "# left", "あと # 日": "# days left", "あと # 時間": "# h left", "あと # 分": "# min left", "あと # 時間 # 分": "#h #m left",
  "＋ 畑 Lv# で # マス ふえる": "+ #2 more plots at Farm Lv#1", "＋ 地下の 拡張 Lv# で もう # 列": "+ #2 more row at Basement Expansion Lv#1", "植える": "Plant", "畑を 作ると 植えられる": "Build a Farm to plant",
  "あいて いる マスが ない": "No empty plots", "えらんだ # マスに 植える": "Plant in # selected plots", "# マスに 植える": "Plant in # plots", "マスに 植える": "Plant", "植える 物": "What to plant", "育つ 時間": "Grow time", "1 マスで": "Per plot",
  "置いて ある": "Placed", "置く": "Place", "工房で 作る ›": "Make at the Workshop ›", "‹ 植える に もどる": "‹ Back to planting", "坑道が まだ ない": "No Mine yet", "隠れ家で 坑道を 作る ›": "Build a Mine in the Hideout ›",
  "なかまを えらんで 掘らせる": "Choose companions to dig", "＋ 坑道 Lv# で もう # 体": "+ #2 more at Mine Lv#1", "（あずかり箱に # こ）": "(# to the holding box)", "＋ 地下の 拡張 Lv# で もう # 体": "+ #2 more at Basement Expansion Lv#1",
  "掘れる 物": "Can dig up", "掘らせる なかま": "Digging companions", "坑道を 作ると 掘らせられる": "Build a Mine to start digging", "掘る 場所が いっぱい": "All digging spots are taken",
  "掘れる なかまが いない（パーティに いない 子が 掘れる）": "No companions can dig (companions not in your party can)", "下の 一覧から えらぶ": "Choose from the list below",
  "Lv の 高い順": "Highest Lv", "Lv の 低い順": "Lowest Lv", "掘らせる": "Send to dig", "置いて います…": "Placing…", "はずして 持ち物に もどした": "Removed and returned to inventory",
  // 戦いの アイテム（2026-10-31）
  "爆弾": "Bombs", "戦いの 薬": "Battle Potions", "アイテム": "Item", "戦いの アイテム（派遣で 使う）": "Battle items (used on expeditions)", "のこり #": "# left",
  // 肥料・つるはし・ランプ（2026-10-31）
  "肥料": "Fertilizer", "上の 肥料": "Better Fertilizer", "肥料を 持って いない": "No fertilizer", "肥料 あと #": "# more fertilizer",
  "つるはし": "Pickaxe", "ランプ": "Lamp", "掘る 数 ×#": "Digs ×#", "銀・金が # 倍": "Silver & gold ×#", "使う": "Use", "のばす": "Extend", "坑道 Lv# から": "From Mine Lv#",
  "使って います…": "Using…", "つるはしを 使った": "Used the Pickaxe", "ランプを 使った": "Used the Lamp",
  "もどして います…": "Returning…", "とって います…": "Harvesting…", "とれた！": "Harvested!", "うけとって います…": "Collecting…", "掘れた！": "Dug up!", "坑道へ 送って います…": "Sending to the Mine…", "植えて います…": "Planting…",
  "畑": "Farm", "坑道": "Mine", "畑・坑道": "Farm · Mine", "工房": "Workshop", "作業台": "Workbench", "クラフト": "Craft",
  // 工房の 加工（作物 → 布・建材）
  "加工": "Processing", "建材": "Lumber", "薬": "Medicine", "エンチャント": "Enchants", "お守り": "Charms", "派遣の 道具": "Expedition tools",
  // 工房の 精錬（workshop.html。鹿さんの 決め、2026-10-31）
  "精錬": "Smelting", "受けとれる #": "Ready #", "空いて いる": "Empty", "炉 #": "Furnace #", "炉": "Furnaces", "延べ棒": "Ingots", "入れる 延べ棒を えらぶ": "Choose an ingot to smelt",
  "受けとる": "Collect", "受けとる（# 本）": "Collect (#)", "入れる 数": "Amount", "本 できた": "done", "ぜんぶ できた": "All done", "炉が 空いて いない": "No free furnace",
  // 製材所（sawmill.html。2026-11-11）
  "製材所を つかう": "Use the Sawmill", "木は 農園で 育てる": "Grow trees on the Farm", "のこぎり台": "Saw benches", "板": "Boards", "のこぎり台 #": "Saw bench #", "受けとれる # 本": "Ready #",
  "原木 # 本": "# logs", "原木が ない": "No logs", "製材所が まだ ない": "No Sawmill yet", "隠れ家で 製材所を 作る": "Build a Sawmill in the Hideout", "作る 板を えらぶ": "Choose a board to cut",
  "本 切った": "cut", "ぜんぶ 切った": "All cut", "受けとる（板 # 枚〜）": "Collect (# boards+)", "もう 1 回 押すと やめる（まだの 原木は もどる）": "Tap again to stop (uncut logs are returned)",
  "製材": "Sawing", "のこぎり台が 空いて いない": "No free saw bench", "できた 板を 受けとると 台が 空く": "Collect finished boards to free a bench", "燃料": "Fuel",
  "のこぎり台 # 台": "# saw benches", "時間 −#%": "Time −#%", "板 ＋# 枚 #%": "+#1 board #2%",
  "製材所が まだ ない（隠れ家で 作る）": "No Sawmill yet (build it in the Hideout)", "のこぎり台を えらんで": "Choose a saw bench", "その 台は 使って いる": "That bench is in use",
  "作る 板を えらんで": "Choose a board", "その 台は 空いて いる": "That bench is empty",
  "鉱石は 坑道で 掘る ›": "Dig ore in the Mine ›", "できた 延べ棒を 受けとると 炉が 空く": "Collect finished ingots to free a furnace",
  "入れて います…": "Loading…", "入れられませんでした": "Couldn't load it", "受けとって います…": "Collecting…", "受けとれませんでした": "Couldn't collect",
  "やめて います…": "Stopping…", "やめられませんでした": "Couldn't stop", "もう 1 回 押すと やめる（まだの 分の 鉱石は もどる）": "Tap again to stop (unsmelted ore is returned)",
  // ---- 施設の 作り直し（2026-11-03）：建設・つまみ・維持費・効果の 1 行（facFx。「・」で 分けて 引く） ----
  "建設": "Construction", "建設を 始める": "Start building", "建設中 #%": "Building #%", "Lv# を 建設中": "Building Lv#", "Lv# に いる 物": "Needed for Lv#",
  "建てられる": "Ready to build", "始められる": "Can start", "いちばん 上": "Max", "いちばん 上の Lv#": "Max level (Lv#)", "Lv# まで": "Up to Lv#",
  "素材は 始めて から 少しずつ 入れられる": "You can add materials bit by bit after starting", "持って いる 素材を 入れる": "Add the materials you have", "手もち #": "have #",
  "時間は 足りた：素材を 入れると できる": "Time's up: add the materials to finish", "グラナート建設": "Granat Construction", "グラナート建設に 頼んだ": "Hired Granat Construction",
  "燃料 # 本": "# fuel", "燃料を 使った": "Used fuel", "足場 # こ": "# scaffold", "足場を 使った": "Used a scaffold", "のこり #・# 時間": "# left · # h",
  // 作業台の ユニーク（2026-11-05）
  "ユニーク": "Unique", "まだ 出て いない ユニーク # こ（ボスの 素材と かくし通路の 素材を 拾うと 出る）": "# uniques not found yet (they appear once you pick up the boss material and the hidden-passage material)",
  "まだ 作れる ユニークが ない。行き先の ボスの 素材と かくし通路の 素材を 拾うと 出てくる": "No uniques to craft yet. They appear once you pick up a destination's boss material and hidden-passage material",
  "★・OP": "★ · OP", "★#・OP #（ミシックと 同じ）": "★# · # OPs (same as a Mythic)", "付けられる 数": "Max equipped", "1 匹に # つまで": "Up to # per pet",
  "ボスからも": "Boss drop", "まれに 出る（#の ボス）": "Rare drop (# boss)", "ユニークは 作業台 Lv# から 作れる": "Uniques can be crafted from Workbench Lv#",
  "ユニークは 作業台 Lv# から": "Uniques from Workbench Lv#", "ユニーク装備は 1 匹に # つまで": "Up to # unique items per pet", "# 時間 # 分": "# h # min", "やれる こと #": "# things to do",
  "無線機を 作ると Lv# から 上げられる（ビサイ諸島の 素材が いる）": "Build the Radio to raise it from Lv# (needs Bisai Isles materials)",
  "つまみ": "Dial", "つまみ Lv#": "Dial Lv#", "いま": "Now", "いま（つまみ Lv#）": "Now (dial Lv#)", "つまみを 回す": "Turn the dial",
  "つまみを Lv# 以上に すると 作れる": "Set the dial to Lv# or higher to make this", "つまみを Lv# 以上に すると 合成できる": "Set the dial to Lv# or higher to fuse",
  "作る たび": "per craft", "研究の たび": "per research", "派遣ごと": "per trip", "うけとる たび": "per collection", "維持費 #": "Upkeep #", "維持費 # クレジット": "Upkeep: # credits", "維持費 # こみ": "incl. # upkeep",
  "維持費の クレジット あと #": "# more credits for upkeep", "合成は 作業台 Lv# から できる": "Fusion unlocks at Workbench Lv#", "なかまを 研究する": "Research companions",
  "Lv# で ふえる": "more at Lv#", "まだ": "Not yet", "素材を # こ 入れた（素材 #%）": "Added # materials (materials #%)",
  "★#〜# は # つ・★# は # つ・★# は # つ（作る たびに くじ）": "★#–#: # · ★#: # · ★#: # (rolled each craft)",
  "# こ できる #%": "×#1 chance #2%", "素材 # こで すむ #%": "Only # materials #%", "作れるだけ（# 回）": "As many as possible (×#)",
  "★# まで": "Up to ★#", "高い ★ ＋#%": "Higher ★ +#%", "素材が # こ #%": "# materials #%", "アタッチメント ★# まで": "Attachments up to ★#", "道具 ＋# こ #%": "+# tool #%",
  "素材 −#%": "Materials −#%", "研究の アメジストと 時間 −#%": "Research Amethyst & time −#%", "採取と 敵の 素材 ＋#%": "Gathering & enemy materials +#%",
  "着いた 階の 階段が 見える": "Shows the stairs on each floor you reach", "休憩の 回復 ×#": "Rest recovery ×#", "倒れた 子が HP #% で 起きる": "Fallen members get up with #% HP",
  "派遣の 経験値 ＋#%": "Expedition XP +#%", "サンプル # こ": "# samples", "枠 # つ": "# slots", "# 枠に なかま # 体": "#2 companions per slot", "なかまを 送る": "Send companions", "鑑定 #": "Appraisal #", "運び屋 素材 #／サンプル #": "Courier #1 mats / #2 samples", "保険 # 時間 # 分": "Insurance #1 h #2 min", "保険 # 時間": "Insurance # h", "保険 # 分": "Insurance # min",
  "サンプルを 見る": "View samples", "ボーダーゾーンが 開いて から（無線機 Lv2）": "After the Border Zone opens (Radio Lv2)", "# しゅるい # こ まで": "Up to #2 per type", "装備 # こ まで": "Up to # gear", "# 体": "# diggers",
  "# 時間に # こ": "#2 per #1 h", "# 時間 # こ": "#2 per #1 h", "ビサイ諸島へ 行ける": "Travel to the Bisai Isles", "ほかの 施設を Lv# から 上げられる": "Other facilities can be raised from Lv#",
  "自動で リサイクル": "Auto-recycle", "自動で リサイクルするのを やめた": "Auto-recycle turned off", "派遣で 拾った 物だけ・ミシックなどは リサイクルしない": "Expedition drops only · Mythics etc. aren't recycled",
};

export const RULES = [
  [/^(.+)を (\d+) こ くべた（(\d+) (分|時間)(?: (\d+) 分)? 早く）$/, (m, p) => `Added ${m[2]} ${P(p, m[1])} (${m[3]}${m[4] === "分" ? " min" : " h"}${m[5] ? ` ${m[5]} min` : ""} sooner)`],   // 燃料（2026-11-11）
  // 素材の 手に入る 所（mat-pop.js）：名前は 「・」で 分けて 1 つずつ 訳す
  [/^(.+) が 落とす（結晶）$/, (m, p) => `Dropped by ${m[1].split("・").map((x) => P(p, x)).join(", ")} (crystal)`],
  [/^(.+) が 落とす$/, (m, p) => `Dropped by ${m[1].split("・").map((x) => P(p, x)).join(", ")}`],
  [/^(.+) を 実った まま 置いて おく$/, (m, p) => `Leave ${m[1].split("・").map((x) => P(p, x)).join(", ")} ripe on the plot`],
  [/^種は (.+) の 採取で$/, (m, p) => `Seeds from gathering in ${m[1].split("・").map((x) => P(p, x)).join(", ")}`],
  [/^(.+) の かけ合わせ$/, (m, p) => `Crossbreed ${m[1].split(" × ").map((x) => P(p, x)).join(" × ")}`],
  [/^(.+) の 手に入る 所$/, (m, p) => p(m[1]) && `Where to get ${p(m[1])}`],
  [/^(.+)（(希少|ボス)）$/, (m, p) => p(m[1]) && `${p(m[1])} (${m[2] === "希少" ? "rare" : "boss"})`],
  [/^★(\d) の OP(?:・付きやすい：(.+?))?・クレジット ([\d,]+)(?:（維持費 (\d+) こみ）)?$/, (m, p) => `★${m[1]} OP${m[2] ? ` · likely: ${p(m[2]) || m[2]}` : ""} · ${m[3]} credits${m[4] ? ` (incl. ${m[4]} upkeep)` : ""}`],
  [/^(.+) ★(\d) が 付いた$/, (m, p) => `${p(m[1]) || m[1]} ★${m[2]} added`],
  [/^・宝箱から スフィア ×(\d+)$/, (m) => ` · ${m[1]} Sphere${m[1] === "1" ? "" : "s"} from chests`],
  // 装備開発の 効果（equip-dev.js の devFxText）・スフィア
  [/^攻撃が 当たると (\d+)% で (.+)$/, (m, p) => { const x = p(m[2]); return x ? `${m[1]}% chance to inflict ${x} on hit` : null; }],
  [/^戦いの はじめに (ATK|DEF|INT|RES|AGI|DEX) \+(\d+)%（(\d+) ターン）$/, (m) => `At battle start: ${m[1]} +${m[2]}% (${m[3]} turns)`],
  [/^戦いの はじめに (.+) (\d+)$/, (m, p) => { const x = p(m[1]); return x ? `At battle start: ${x} ${m[2]}` : null; }],
  [/^(会心|会心の ダメージ|回避|状態異常に 強い|回復する 量|イタズラの ダメージ|技の ダメージ) \+(\d+)%$/, (m) => `${{ 会心: "Crit", "会心の ダメージ": "Crit damage", 回避: "Evasion", "状態異常に 強い": "Status resistance", "回復する 量": "Healing", "イタズラの ダメージ": "Prank damage", "技の ダメージ": "Skill damage" }[m[1]]} +${m[2]}%`],
  [/^受ける ダメージ −(\d+)%$/, (m) => `Damage taken −${m[1]}%`], [/^与えた ダメージの (\d+)% を 回復$/, (m) => `Heal ${m[1]}% of damage dealt`],
  [/^最初の 攻撃の ダメージ \+(\d+)%$/, (m) => `First attack damage +${m[1]}%`], [/^毎ターン 最大 HP の ([\d.]+)% を 回復$/, (m) => `Heal ${m[1]}% of max HP each turn`], [/^(\d+) ターンごとに MP \+1$/, (m) => `MP +1 every ${m[1]} turns`],
  [/^(.+)の スフィア$/, (m, p) => { const x = p(m[1]); return x ? `Sphere from ${x}` : null; }],
  [/^鑑定した スフィア (\d+) こ$/, (m) => `${m[1]} appraised Sphere${m[1] === "1" ? "" : "s"}`],
  [/^鑑定して いない スフィア (\d+) こ（$/, (m) => `${m[1]} unappraised (`], [/^で 鑑定）$/, () => ")"],
  [/^★(\d) で 付けた$/, (m) => `set at ★${m[1]}`],
  [/^売った：素材 ([\d,]+) こ → クレジット \+([\d,]+)$/, (m) => `Sold ${m[1]} materials → +${m[2]} credits`],   // あずかり箱を ぜんぶ 売る
  [/^鑑定した (\d+) こ：(.+?)(?: ほか (\d+) こ)?$/, (m, p) => `Appraised ${m[1]}: ${m[2].split("・").map((x) => { const k = x.match(/^(.+) ★(\d)$/); return k ? `${p(k[1]) || k[1]} ★${k[2]}` : x; }).join(" · ")}${m[3] ? ` +${m[3]} more` : ""}`],   // まとめて 鑑定
  [/^鑑定した：(.+) ★(\d)$/, (m, p) => `Appraised: ${p(m[1]) || m[1]} ★${m[2]}`], [/^(.+) ★(\d) の スフィアを はめた$/, (m, p) => `Set a ${p(m[1]) || m[1]} ★${m[2]} Sphere`],
  // 施設の 作り直し（2026-11-03）
  [/^(.+) Lv(\d+) の 建設を 始めた（([\d,]+) クレジット）$/, (m, p) => p(m[1]) && `Started building ${p(m[1])} Lv${m[2]} (${m[3]} credits)`],
  [/^(.+)の つまみを Lv(\d+) に した（維持費 ([\d,]+)）$/, (m, p) => p(m[1]) && `Set the ${p(m[1])} dial to Lv${m[2]} (upkeep ${m[3]})`],
  [/^(.+)が Lv(\d+) に なった！ (.+)$/, (m, p) => p(m[1]) && p(m[3]) && `${p(m[1])} reached Lv${m[2]}! ${p(m[3])}`],
  [/^のこり (.+)$/, (m, p) => p(m[1]) && `${p(m[1])} left`], [/^工期 (.+)$/, (m, p) => p(m[1]) && `Build time ${p(m[1])}`],
  [/^素材は そろった：のこり (.+) で できる$/, (m, p) => p(m[1]) && `Materials complete: done in ${p(m[1])}`],
  [/^研究中・あと (.+)$/, (m, p) => p(m[1]) && `Researching · ${p(m[1])} left`],
  [/^研究を 始めた：スキルツリー「(.+)」（アメジスト ([\d,]+)）。時間が 来ると 研究ずみに なる$/, (m, p) => `Research started: skill tree “${p(m[1]) || m[1]}” (${m[2]} Amethyst). It finishes when the time is up`],
  // 装備
  [/^コア ★(\d)$/, (m) => `Core ★${m[1]}`], [/^(.+)：なし$/, (m, p) => p(m[1]) && `${p(m[1])}: none`], [/^(.+)：(.+)$/, (m, p) => p(m[1]) && p(m[2]) && `${p(m[1])}: ${p(m[2])}`],
  [/^(.+)の 装備は まだ ない。$/, (m, p) => p(m[1]) && `No ${p(m[1])} gear yet. Get some from`],
  [/^(.+)から はずして つける$/, (m, p) => `Take from ${P(p, m[1])} and equip`], [/^(.+)に つける$/, (m, p) => `Equip on ${P(p, m[1])}`],
  [/^とくべつな効果：(.+)$/, (m, p) => p(m[1]) && `Special effect: ${p(m[1])}`], [/^いまの (.+) ★(\d) とくらべると$/, (m, p) => p(m[1]) && `Compared with current ${p(m[1])} ★${m[2]}`],
  [/^自動で 売る(.*)$/, (m, p) => `Auto-sell${m[1] ? " " + P(p, m[1]) : ""}`], [/^装備でふえる分　?(.*)$/, (m, p) => `From gear${m[1] ? ": " + P(p, m[1]) : ""}`],
  [/^★(\d) 以下$/, (m) => `★${m[1]} and below`], [/^(.+)は (.+) を 重く$/, (m, p) => p(m[1]) && `${p(m[1])} weights ${P(p, m[2])}`], [/^低い 能力（(.+)）を 重く$/, (m) => `Weights low stats (${m[1]})`],
  [/^(.+)から 外す$/, (m, p) => `Take from ${P(p, m[1])}`], [/^強さ (\d+) →$/, (m) => `Power ${m[1]} →`], [/^ほか (\d+) 枠$/, (m) => `${m[1]} more slots`],
  [/^(\d+) 枠 かえた・(.+)$/, (m, p) => `Changed ${m[1]} slots · ${m[2].split("・").map((x) => { const k = x.match(/^(.+) 強さ (\d+) → (\d+)$/); return k ? `${P(p, k[1])} power ${k[2]} → ${k[3]}` : P(p, x); }).join(" · ")}`],
  [/^(.+) ★(\d) を 抜く$/, (m, p) => p(m[1]) && `Extract ${p(m[1])} ★${m[2]}`], [/^(.+) と 入れかえ$/, (m, p) => p(m[1]) && `Replace ${p(m[1])}`],
  [/^(.+)は もう 付いて いる（同じ OP と 入れかえ）$/, (m, p) => p(m[1]) && `${p(m[1])} is already on it (replaces the same OP)`],
  [/^リサイクルは (.+)の 採取の 素材(.*)$/, (m, p) => p(m[1]) && `Recycling gives gathered materials from ${p(m[1])}${m[2] ? " " + P(p, m[2]) : ""}`],
  [/^玉 ([\d,]+) で 売る$/, (m) => `Sell for ${m[1]} balls`], [/^クレジット ([\d,]+) で 売る$/, (m) => `Sell for ${m[1]} credits`], [/^素材 (\d+) こに する$/, (m) => `Turn into ${m[1]} materials`],
  [/^付けて いる (\d+) こ$/, (m) => `${m[1]} equipped`], [/^ミシック・合成 (\d+) こ$/, (m) => `${m[1]} Mythic/fused`],
  [/^(\d+) こ（すべての 部位）(?:・(.+)は 入れない)?$/, (m, p) => `${m[1]} (all slots)${m[2] ? ` · excluding ${P(p, m[2])}` : ""}`], [/^・(.+)は 入れない$/, (m, p) => ` · excluding ${P(p, m[1])}`],
  [/^もう一度 押すと (\d+) こ 手放す$/, (m) => `Tap again to discard ${m[1]}`], [/^(\d+) こを (.+)$/, (m, p) => p(m[2]) && `${m[1]}: ${p(m[2])}`],
  [/^派遣で 拾った ★(\d) 以下を (.+)$/, (m, p) => p(m[2]) && `Expedition gear ★${m[1]} and below: ${p(m[2])}`],
  [/^(\d+) こ リサイクル：素材 (\d+) こ(?:（あずかり箱に (\d+) こ）)?$/, (m) => `Recycled ${m[1]}: ${m[2]} materials${m[3] ? ` (${m[3]} to the holding box)` : ""}`],
  [/^(\d+) こ 売った：(玉|クレジット) ([\d,]+)$/, (m) => `Sold ${m[1]}: ${m[3]} ${m[2] === "玉" ? "balls" : "credits"}`],
  [/^(.+) ★(\d) の コアが できた$/, (m, p) => p(m[1]) && `Made a ${p(m[1])} ★${m[2]} core`], [/^(.+) ★(\d) を 付けた$/, (m, p) => p(m[1]) && `Attached ${p(m[1])} ★${m[2]}`],
  [/^(.+)を はずした$/, (m, p) => p(m[1]) && `Unequipped ${p(m[1])}`], [/^(.+)に (.+)を つけた$/, (m, p) => p(m[2]) && `Equipped ${p(m[2])} on ${P(p, m[1])}`],
  [/^付ける（(.+)）$/, (m, p) => `Attach (${P(p, m[1])})`], [/^(.+)を えらぶ$/, (m, p) => p(m[1]) && `Choose ${p(m[1])}`],
  // おやつ工房
  [/^([^：、・]+) あと (\d+)$/, (m, p) => p(m[1]) && `${p(m[1])}: ${m[2]} more`],
  // 隠れ家
  [/^あと (\d+) 日(.*)$/, (m, p) => `${n1(m[1], "day", "days")} left${m[2] ? " " + P(p, m[2]) : ""}`], [/^・品質(\d)$/, (m) => ` · Q${m[1]}`], [/^品質(\d)$/, (m) => `Q${m[1]}`], [/^品質(\d) ×(\d+)$/, (m) => `Q${m[1]} ×${m[2]}`],
  [/^(\d+) こ・はやい物は あと (\d+) 日で なくなる$/, (m) => `${m[1]} · the oldest disappear in ${n1(m[2], "day", "days")}`], [/^あと (\d+) 日・装備$/, (m) => `${n1(m[1], "day", "days")} left · gear`],
  [/^(.+)。いまは ない$/, (m, p) => p(m[1]) && `${p(m[1])}. None right now`], [/^(.+)の 強化$/, (m, p) => p(m[1]) && `Upgrade ${p(m[1])}`],
  [/^預かり箱は からっぽ。倉庫の その しゅるいが いっぱいの ときに、入りきらない 物が (\d+) 日 入る$/, (m) => `The holding box is empty. When a type is full in Storage, overflow is kept here for ${m[1]} days`],
  [/^いちばん上の Lv(\d) です。いまは「(.+)」$/, (m, p) => `Maxed at Lv${m[1]}. Now: “${P(p, m[2])}”`], [/^Lv(\d) です。いまは「(.+)」$/, (m, p) => `Lv${m[1]}. Now: “${P(p, m[2])}”`], [/^(.+)を Lv(\d) に$/, (m, p) => p(m[1]) && `${p(m[1])} to Lv${m[2]}`],
  [/^いま（Lv(\d)）：(.+)$/, (m, p) => p(m[2]) && `Now (Lv${m[1]}): ${p(m[2])}`], [/^倉庫に 入れた：(\d+) こ(.*)$/, (m, p) => `Put in Storage: ${m[1]}${m[2] ? " " + P(p, m[2]) : ""}`],
  [/^（のこりは 箱に）$/, () => "(the rest went to the box)"], [/^(.+)が Lv(\d) に なった！ ?(.*)$/, (m, p) => p(m[1]) && `${p(m[1])} reached Lv${m[2]}!${m[3] ? " " + P(p, m[3]) : ""}`],
  // 作業台
  [/^(.+)（ときどき (.+)）$/, (m, p) => p(m[1]) && p(m[2]) && `${p(m[1])} (sometimes ${p(m[2])})`], [/^★(\d) を 使う（★の 低い物から）$/, (m) => `Uses ★${m[1]} (lowest ★ first)`],
  [/^(.+)の 1.5 倍$/, (m, p) => p(m[1]) && `${p(m[1])} ×1.5`], [/^(\d+)% で「(.+)」$/, (m, p) => p(m[2]) && `${m[1]}%: “${p(m[2])}”`], [/^玉 あと ([\d,]+)$/, (m) => `${m[1]} more balls`],
  // 工房
  [/^作れるだけ(.*)$/, (m, p) => `As many as possible${m[1] ? " " + P(p, m[1]) : ""}`], [/^アタッチメント (\d+) こ・武器に 付ける ›$/, (m) => `${m[1]} attachments · attach to a weapon ›`],
  // 畑と 坑道
  [/^(\d+) 時間(.*)$/, (m, p) => `${m[1]} h${m[2] ? " " + P(p, m[2]) : ""}`], [/^(.+) の マス（あき）$/, (m) => `Plot ${m[1]} (empty)`],
  [/^(.+)（とれる）$/, (m, p) => p(m[1]) && `${p(m[1])} (ready)`], [/^(.+)（育って いる）$/, (m, p) => p(m[1]) && `${p(m[1])} (growing)`],
  [/^(\d+) 列目の スプリンクラー(?:（(.+)）)?$/, (m, p) => `Row ${m[1]} sprinkler${m[2] ? ` (${P(p, m[2])})` : ""}`],
  [/^(.+)を 持って いない（(.+)の 採取で とれる）$/, (m, p) => p(m[1]) && p(m[2]) && `You don't have ${p(m[1])} (gather it in ${p(m[2])})`],
  [/^(\d+)〜(\d+) こ・(.+)（スプリンクラーで 上がる）$/, (m, p) => `${m[1]}–${m[2]} · ${P(p, m[3])} (sprinklers raise it)`], [/^・持って いる (\d+)$/, (m) => ` · own ${m[1]}`],
  [/^つぎに 掘れる まで あと (.+)$/, (m, p) => `Next dig in ${P(p, m[1])}`], [/^いっぱい（(\d+) こ）・うけとると また 掘る$/, (m) => `Full (${m[1]}) · collect to keep digging`],
  [/^([\d,]+) こ たまった・いっぱい まで あと (.+)$/, (m, p) => `${m[1]} stored · full in ${P(p, m[2])}`], [/^(.+)に 掘らせる$/, (m, p) => `Send ${P(p, m[1])} to dig`],
  [/^(.+)を 置いた$/, (m, p) => p(m[1]) && `Placed the ${p(m[1])}`], [/^(.+)が もどった(.*)$/, (m, p) => `${P(p, m[1])} came back${m[2] ? " " + P(p, m[2]) : ""}`],
  [/^(.+)が 掘りはじめた$/, (m, p) => `${P(p, m[1])} started digging`], [/^(.+)を (\d+) マスに 植えた$/, (m, p) => p(m[1]) && `Planted ${p(m[1])} in ${m[2]} plots`],
  [/^(.+) (\d+) → (\d+) こ$/, (m, p) => p(m[1]) && `${p(m[1])} ×${m[2]} → ${m[3]}`],   // 工房の 加工（原木 1 → 薪 3 も）
  [/^(パン|薬草あめ|ジャム|串焼き|苔ようかん|コーヒー|麦茶|草餅|笹だんご|ハーブクッキー|チョコ|星の パン|ラテ|よもぎ団子|タルト|クッキー|ココナッツ|天ぷら|黒糖|ジュース|ニライ麦茶|ビターチョコ|キャンディ|ゼリー|パイ|シャーベット|プリン)が 足りない：あと (\d+)$/, (m, p) => `Not enough ${P(p, m[1])}: ${m[2]} more`],   // 栄養の おやつ
  // 研究の 葉（2026-10-31）
  [/^アメジスト ([\d,]+) ＋ (.+) (\d+) で サブツリーに つけられる（この子は のこる）$/, (m, p) => p(m[2]) && `Costs ${m[1]} Amethyst + ${m[3]} ${p(m[2])} to add as a subtree (this companion stays)`],
  [/^(.+) あと (\d+)（畑で 育てる）$/, (m, p) => p(m[1]) && `${m[2]} more ${p(m[1])} (grow it on the farm)`],
  [/^＋ (.+) (\d+)）$/, (m, p) => p(m[1]) && `+ ${m[2]} ${p(m[1])})`], [/^研究する（アメジスト ([\d,]+) ＋ (.+) (\d+)）$/, (m, p) => p(m[2]) && `Research (${m[1]} Amethyst + ${m[3]} ${p(m[2])})`],
  [/^なかまの画面で 研究（アメジスト ([\d,]+) ＋ (.+) (\d+)）・懐柔できる$/, (m, p) => p(m[2]) && `Research it on the Companions screen (${m[1]} Amethyst + ${m[3]} ${p(m[2])}) to tame it`],
  // 工房の 精錬
  [/^1 本 (.+)$/, (m, p) => p(m[1]) && `${p(m[1])} each`],
  [/^つぎの 1 本 あと (.+)・ぜんぶ (.+)$/, (m, p) => p(m[1]) && `Next in ${p(m[1])} · all by ${m[2]}`],
  [/^炉 (\d) に 入れる（(\d+) 本・(.+)）$/, (m, p) => p(m[3]) && `Load Furnace ${m[1]} (${m[2]} · ${p(m[3])})`],
  [/^炉 (\d) に 入れた（ぜんぶ (.+)）$/, (m) => `Loaded Furnace ${m[1]} (all by ${m[2]})`],
  // 製材所（2026-11-11）
  [/^原木 1 本 → 板 (\d+) 枚(?:（(\d+)% で ＋1 枚）)?・1 本 (.+)$/, (m, p) => p(m[3]) && `1 log → ${m[1]} boards${m[2] ? ` (${m[2]}% chance of +1)` : ""} · ${p(m[3])} each`],
  [/^台 (\d) に 入れる（(\d+) 本・(.+)）$/, (m, p) => p(m[3]) && `Load Bench ${m[1]} (${m[2]} · ${p(m[3])})`],
  [/^台 (\d) に 入れた（ぜんぶ (.+)）$/, (m) => `Loaded Bench ${m[1]} (all by ${m[2]})`],
  [/^(.+)を (\d+) 枚 受けとった(?:（(\d+) 枚 多く できた）)?(?:（倉庫が いっぱいで (\d+) 枚は あずかり箱へ）)?$/, (m, p) => p(m[1]) && `Collected ${p(m[1])} ×${m[2]}${m[3] ? ` (${m[3]} extra)` : ""}${m[4] ? ` (storage full: ${m[4]} went to the holding box)` : ""}`],
  [/^やめた（(?:板 (\d+) 枚 受けとり、)?原木 (\d+) 本を もどした）$/, (m) => `Stopped (${m[1] ? `collected ${m[1]} boards, ` : ""}returned ${m[2]} logs)`],
  [/^(.+)は 農園で 育てる ›$/, (m, p) => p(m[1]) && `Grow ${p(m[1])} on the Farm ›`],
  [/^(.+)を (\d+) 本 受けとった(?:（倉庫が いっぱいで (\d+) 本は あずかり箱へ）)?$/, (m, p) => p(m[1]) && `Collected ${p(m[1])} ×${m[2]}${m[3] ? ` (storage full: ${m[3]} went to the holding box)` : ""}`],
  [/^やめた（(?:(\d+) 本 受けとり、)?(\d+) 本ぶんの 鉱石を もどした）$/, (m) => `Stopped (${m[1] ? `collected ${m[1]}, ` : ""}returned ore for ${m[2]})`],
  [/^自動で リサイクル(.+)$/, (m, p) => `Auto-recycle ${P(p, m[1].trim())}`],
];
