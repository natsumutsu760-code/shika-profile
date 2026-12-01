// 地下の 隠れ家（鹿さんの決め、2026-10-22）。ななめ見下ろしの 1 部屋、うす暗い 秘密基地（ランプ・ネオン・画面が 光る）
// makeHideout(lv) が THREE.Group を返す。lv は { bench: 0〜3, ... }。施設の Lv で 見た目が かわる（Lv0 は 箱と 設計図だけの 空き地）
// ラウンジと 同じ ローポリ（箱と 筒の 組み合わせ）。1 マス ＝ 1。部屋は 12 × 10。地下の 拡張（lv.dig）で 奥の かべの 向こうへ 6・12・18 マス 広がる
import * as THREE from "three";
import { FACILITIES } from "./facilities.js";

const M = {}, mat = (c, o = {}) => (M[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0, flatShading: true, ...o }));
const glow = (c, k = 1.6) => mat(c, { emissive: c, emissiveIntensity: k, roughness: 0.4 });
function box(p, w, h, d, c, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "string" ? mat(c) : c); m.position.set(x, y + h / 2, z); p.add(m); return m; }
function cyl(p, rt, rb, h, c, x = 0, y = 0, z = 0, seg = 8) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === "string" ? mat(c) : c); m.position.set(x, y + h / 2, z); p.add(m); return m; }
function ball(p, r, c, x = 0, y = 0, z = 0, seg = 8) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), typeof c === "string" ? mat(c) : c); m.position.set(x, y, z); p.add(m); return m; }
// 横に ねかせた 棒（まんなかを x,y,z に 置く）。axis は "x" か "z"
function rod(p, r, len, c, x, y, z, axis = "x", seg = 8) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), typeof c === "string" ? mat(c) : c); m.position.set(x, y, z); if (axis === "x") m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2; p.add(m); return m; }
function lamp(p, c, k, x, y, z, dist = 4) { const L = new THREE.PointLight(c, k, dist, 1.6); L.position.set(x, y, z); p.add(L); return L; }

// Lv0：床の テープの わく・段ボール・まるめた 設計図（ここに 作れる）
function empty(g, w = 2.2, d = 1.2) {
  const tape = mat("#E8B23A", { roughness: 0.5 });
  [[w, 0.06, 0, -d / 2], [w, 0.06, 0, d / 2], [0.06, d, -w / 2, 0], [0.06, d, w / 2, 0]].forEach(([a, b, x, z]) => box(g, a, 0.02, b, tape, x, 0, z));
  box(g, 0.6, 0.45, 0.5, "#B98A55", -0.5, 0, 0.1).rotation.y = 0.2; box(g, 0.45, 0.35, 0.4, "#A97A48", -0.45, 0.45, 0.1).rotation.y = -0.1;
  rod(g, 0.07, 0.8, "#3E7BE6", 0.45, 0.07, 0.2);
}
const legs = (g, w, d, h, c) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => box(g, 0.08, h, 0.08, c, (i * (w - 0.12)) / 2, 0, (j * (d - 0.12)) / 2));

// ---------- 施設（正面は +z。lv ごとに 道具が ふえる） ----------
const ST = {
  bench(g, lv, fx) {   // 作業台：つくえ・万力 → 道具の 板 → ランプと 光る 線
    if (!lv) return empty(g);
    const top = lv >= 2 ? "#8E96AC" : "#B07A45";
    legs(g, 2.2, 1, 0.9, "#5B4636"); box(g, 2.2, 0.12, 1, top, 0, 0.9, 0);
    box(g, 0.3, 0.2, 0.25, "#6A7088", -0.8, 1.02, 0.25); box(g, 0.5, 0.05, 0.08, "#C9CED8", 0.3, 1.02, 0.2).rotation.y = 0.4;
    if (lv >= 2) { box(g, 2.1, 1.1, 0.06, "#C9A06A", 0, 1.35, -0.47); [["#E8393C", -0.6], ["#2EA8FF", -0.1], ["#FFC21A", 0.4], ["#22CC88", 0.8]].forEach(([c, x]) => box(g, 0.08, 0.45, 0.04, c, x, 1.6, -0.42)); box(g, 0.7, 0.55, 0.7, "#5E6680", 0.65, 0, 0); }
    if (lv >= 3) { cyl(g, 0.03, 0.03, 0.7, "#3A3550", -0.95, 1.02, -0.3); const b = ball(g, 0.1, glow("#FFD38A", 2.2), -0.7, 1.75, -0.15); b.scale.set(1.3, 0.7, 1.3); box(g, 2.2, 0.03, 0.03, glow("#FFB547", 2.5), 0, 0.88, 0.51); fx.push({ glow: b }); }
    lamp(g, "#FFB561", [0, 0.6, 1.2, 1.9][lv], 0, 2.2, 0.8);
  },
  lab(g, lv, fx) {   // 研究所：フラスコ → 画面と たな → 光る 液の 筒
    if (!lv) return empty(g);
    legs(g, 2, 0.9, 0.85, "#3E3A55"); box(g, 2, 0.1, 0.9, "#D9DCEB", 0, 0.85, 0);
    [["#B57BFF", -0.6], ["#4BE0A0", -0.35], ["#FF7AC8", -0.1]].forEach(([c, x]) => { cyl(g, 0.11, 0.13, 0.22, mat("#E8F0FF", { transparent: true, opacity: 0.55 }), x, 0.95, 0.15); cyl(g, 0.1, 0.11, 0.12, glow(c, 1.4), x, 0.95, 0.15); });
    if (lv >= 2) { box(g, 0.7, 0.45, 0.08, "#24203A", 0.5, 1.1, -0.25); box(g, 0.6, 0.36, 0.02, glow("#8E6CFF", 1.8), 0.5, 1.145, -0.2); box(g, 1.8, 0.06, 0.35, "#4A4466", 0, 1.7, -0.3); [-0.6, -0.2, 0.2, 0.6].forEach((x) => cyl(g, 0.08, 0.08, 0.22, mat("#C9B8FF", { transparent: true, opacity: 0.7 }), x, 1.76, -0.3)); }
    if (lv >= 3) { const tube = new THREE.Group(); tube.position.set(1.35, 0, 0.1); g.add(tube); cyl(tube, 0.32, 0.36, 0.2, "#3A3550"); cyl(tube, 0.3, 0.3, 1.6, mat("#CDE8FF", { transparent: true, opacity: 0.3 }), 0, 0.2); const liq = cyl(tube, 0.26, 0.26, 1.3, glow("#7CF2C2", 1.2), 0, 0.25); cyl(tube, 0.32, 0.32, 0.15, "#3A3550", 0, 1.8); fx.push({ bob: liq }); lamp(g, "#7CF2C2", 1.4, 1.35, 1.2, 0.6, 3); }
    lamp(g, "#C9A8FF", [0, 0.7, 1.1, 1.3][lv], 0, 2.1, 0.8);
  },
  snack(g, lv, fx) {   // おやつ工房：台と オーブン → ミキサーと クッキー → クッキーの ネオン
    if (!lv) return empty(g);
    box(g, 2.2, 0.9, 0.9, "#E9D9C2", 0, 0, 0); box(g, 2.25, 0.08, 0.95, "#C98A3A", 0, 0.9, 0);
    box(g, 0.8, 0.7, 0.7, "#7A5A44", -0.55, 0.98, -0.05); box(g, 0.5, 0.32, 0.02, glow("#FF9B3D", 1.6), -0.55, 1.12, 0.31);
    cyl(g, 0.15, 0.15, 0.28, mat("#F6F0E6", { transparent: true, opacity: 0.7 }), 0.55, 0.98, 0.1); cyl(g, 0.16, 0.16, 0.05, "#C98A3A", 0.55, 1.26, 0.1);
    if (lv >= 2) { box(g, 0.25, 0.5, 0.3, "#FF6F8E", 0.15, 0.98, -0.15); box(g, 0.6, 0.03, 0.4, "#9AA3B8", 0.6, 1.3, -0.2); [-0.15, 0, 0.15].forEach((x) => cyl(g, 0.06, 0.06, 0.03, "#B97A3E", 0.6 + x, 1.33, -0.2, 10)); }
    if (lv >= 3) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 6, 20), glow("#FFB04A", 2.4)); s.position.set(0, 2, -0.45); g.add(s); [[-0.1, 0.1], [0.12, 0.05], [0, -0.13]].forEach(([x, y]) => ball(g, 0.04, glow("#FF7A3A", 2.4), x, 2 + y, -0.43, 6)); fx.push({ flicker: s }); lamp(g, "#FFB04A", 1.2, 0, 2, 0.4, 3); }
    lamp(g, "#FFC58A", [0, 0.6, 1, 1.2][lv], 0, 2.1, 0.8);
  },
  maproom(g, lv, fx) {   // 地図室：地図の つくえ → かべの 板と ピン → 光る 地球儀
    if (!lv) return empty(g);
    legs(g, 1.8, 1.2, 0.8, "#4A3A2E"); box(g, 1.8, 0.1, 1.2, "#6B4F3A", 0, 0.8, 0);
    box(g, 1.6, 0.02, 1.0, "#3E9E6E", 0, 0.9, 0); [[-0.4, -0.2, 0.5, 0.3], [0.3, 0.15, 0.6, 0.35], [0.1, -0.25, 0.3, 0.2]].forEach(([x, z, w, d]) => box(g, w, 0.025, d, "#7FD39A", x, 0.9, z));
    cyl(g, 0.22, 0.22, 0.5, "#5B4636", 0.95, 0, 0.6);
    if (lv >= 2) { box(g, 1.8, 1, 0.06, "#C9A06A", 0, 1.3, -0.62); [[-0.5, 1.6], [0.2, 1.9], [0.6, 1.5], [-0.1, 1.45]].forEach(([x, y]) => ball(g, 0.04, "#E8393C", x, y, -0.57, 6)); }
    if (lv >= 3) { const gl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), glow("#46D4FF", 1.6)); gl.material = gl.material.clone(); gl.material.wireframe = true; gl.position.set(0, 1.45, 0); g.add(gl); cyl(g, 0.12, 0.16, 0.08, glow("#46D4FF", 1.2), 0, 0.92, 0); fx.push({ spin: gl }); lamp(g, "#46D4FF", 1.5, 0, 1.6, 0.4, 3); }
    lamp(g, "#BFF2C8", [0, 0.6, 1, 1.1][lv], 0, 2.1, 0.8);
  },
  medic(g, lv, fx) {   // 救護室：ベッドと 赤い 十字 → 薬の たなと 点滴 → 心ぞうの 画面
    if (!lv) return empty(g);
    legs(g, 2, 0.9, 0.45, "#9AA3B8"); box(g, 2, 0.1, 0.9, "#C9CED8", 0, 0.45, 0); box(g, 1.9, 0.15, 0.85, "#F4F6FB", 0, 0.55, 0); box(g, 0.45, 0.12, 0.6, "#DCE6FF", -0.7, 0.7, 0);
    box(g, 0.5, 0.15, 0.04, glow("#FF5A64", 1.2), 0, 1.6, -0.45); box(g, 0.15, 0.5, 0.04, glow("#FF5A64", 1.2), 0, 1.43, -0.45);
    if (lv >= 2) { box(g, 0.7, 1.2, 0.4, "#F4F6FB", 1.35, 0, -0.2); box(g, 0.2, 0.06, 0.02, "#FF5A64", 1.35, 0.85, 0.01); box(g, 0.06, 0.2, 0.02, "#FF5A64", 1.35, 0.78, 0.01); cyl(g, 0.02, 0.02, 1.7, "#9AA3B8", -1.25, 0, 0.3); box(g, 0.18, 0.25, 0.08, mat("#BFE8FF", { transparent: true, opacity: 0.7 }), -1.25, 1.45, 0.3); }
    if (lv >= 3) { box(g, 0.55, 0.4, 0.3, "#24203A", 1.35, 1.2, -0.15); const sc = box(g, 0.45, 0.28, 0.02, glow("#4BE07A", 1.8), 1.35, 1.26, 0.01); fx.push({ flicker: sc }); lamp(g, "#7CF2A0", 1, 1.3, 1.6, 0.4, 3); }
    lamp(g, "#FFE0E0", [0, 0.6, 0.9, 1.1][lv], 0, 2.1, 0.8);
  },
  gym(g, lv, fx) {   // トレーニング室：マットと ダンベル → ランニングマシン → サンドバッグと ネオン
    if (!lv) return empty(g);
    box(g, 2, 0.05, 1.3, "#2E6FD9", 0, 0, 0);
    [-0.5, -0.1].forEach((z) => { rod(g, 0.03, 0.5, "#9AA3B8", -0.4, 0.12, z + 0.5); [-0.2, 0.2].forEach((d) => rod(g, 0.09, 0.08, "#2A2533", -0.4 + d, 0.12, z + 0.5)); });
    if (lv >= 2) { box(g, 0.7, 0.2, 1.3, "#3A3550", 0.6, 0.05, -0.05); box(g, 0.6, 0.04, 1.1, "#1E1A2A", 0.6, 0.25, -0.05); [-0.25, 0.25].forEach((x) => box(g, 0.05, 0.9, 0.05, "#9AA3B8", 0.6 + x, 0.25, -0.55)); box(g, 0.6, 0.08, 0.2, glow("#2EA8FF", 1.2), 0.6, 1.1, -0.55); }
    if (lv >= 3) { cyl(g, 0.02, 0.02, 0.6, "#5A5470", -0.6, 2.2, -0.3); const bag = cyl(g, 0.2, 0.2, 0.8, "#D9443C", -0.6, 1.3, -0.3, 10); fx.push({ swing: bag }); [[0, 0.25, 0.3], [0.12, 0.05, 0.25]].forEach(([x, y, l]) => box(g, 0.05, l, 0.03, glow("#46D4FF", 2.4), 0.4 + x, 1.7 + y, -0.6).rotation.z = 0.5); lamp(g, "#46B4FF", 1.2, 0, 1.8, 0.2, 3); }
    lamp(g, "#BFDFFF", [0, 0.6, 0.9, 1.1][lv], 0, 2.1, 0.8);
  },
  armory(g, lv, fx) {   // 武器庫：剣の 立てかけ台 → 槍の 台と 盾 → 光る 剣の ショーケース
    if (!lv) return empty(g);
    const stand = (x) => { const R = new THREE.Group(); R.position.set(x, 0, -0.15); g.add(R); box(R, 0.95, 0.12, 0.45, "#5B4636"); [-0.44, 0.44].forEach((i) => box(R, 0.07, 1.5, 0.07, "#5B4636", i, 0, -0.15)); box(R, 0.95, 0.07, 0.1, "#6E5440", 0, 1.3, -0.15); return R; };
    const S = stand(-0.55);
    [-0.28, 0, 0.28].forEach((x, k) => { const w = new THREE.Group(); w.position.set(x, 0.12, 0.05); w.rotation.x = -0.18; S.add(w);   // 剣：刃・つば・つか
      box(w, 0.07, 0.95, 0.02, ["#C9CED8", "#B8C4D8", "#D8D2C0"][k], 0, 0.3, 0); box(w, 0.24, 0.05, 0.07, "#C9A06A", 0, 0.26, 0); box(w, 0.05, 0.26, 0.05, "#3A3550"); });
    if (lv >= 2) {
      const P = stand(0.55);
      [-0.28, 0, 0.28].forEach((x) => { cyl(P, 0.025, 0.025, 1.7, "#8A6A48", x, 0.12, 0.02); cyl(P, 0, 0.06, 0.22, "#C9CED8", x, 1.82, 0.02); });   // 槍
      const sh = cyl(g, 0.34, 0.34, 0.06, "#3E7BE6", 1.08, 0.36, 0.25, 12); sh.rotation.x = Math.PI / 2 - 0.25; ball(g, 0.07, "#FFC21A", 1.08, 0.38, 0.29);   // 盾
    }
    if (lv >= 3) {   // まんなか 手前に ガラスの ケースと 光る 剣
      box(g, 0.5, 0.5, 0.4, "#3A3550", 0, 0, 0.5); box(g, 0.46, 0.7, 0.36, mat("#CDE8FF", { transparent: true, opacity: 0.25 }), 0, 0.5, 0.5);
      const b = box(g, 0.06, 0.55, 0.02, glow("#8EE8FF", 2.4), 0, 0.58, 0.5); box(g, 0.2, 0.04, 0.06, glow("#FFC21A", 1.8), 0, 0.6, 0.5); fx.push({ spin: b });
    }
    lamp(g, "#FFD9A0", [0, 0.6, 1, 1.6][lv], 0, 2.2, 0.8);
  },
  storage(g, lv, fx) {   // 倉庫：たなが ふえる（Lv1 1 つ・Lv2 2 つ・Lv3 3 つと 光る ふだ）
    if (!lv) return empty(g, 2.6, 1.2);
    const racks = lv, crate = ["#B98A55", "#7A8299", "#3E7BE6", "#22CC88", "#E8B23A"];
    for (let r = 0; r < racks; r++) {
      const x = (r - (racks - 1) / 2) * 1.05, R = new THREE.Group(); R.position.set(x, 0, 0); g.add(R);
      [-1, 1].forEach((i) => box(R, 0.06, 2, 0.06, "#5E6680", i * 0.45, 0, -0.25)); [-1, 1].forEach((i) => box(R, 0.06, 2, 0.06, "#5E6680", i * 0.45, 0, 0.25));
      [0.1, 0.75, 1.4].forEach((y, k) => { box(R, 0.96, 0.05, 0.56, "#7A8299", 0, y, 0); box(R, 0.35, 0.3, 0.35, crate[(r * 3 + k) % crate.length], -0.2, y + 0.05, 0); if ((r + k) % 2 === 0) box(R, 0.3, 0.25, 0.3, crate[(r * 3 + k + 2) % crate.length], 0.22, y + 0.05, 0.02); });
      if (lv >= 3) box(R, 0.5, 0.06, 0.02, glow("#FFC21A", 1.8), 0, 1.95, 0.29);
    }
    lamp(g, "#E6ECFF", [0, 0.6, 0.9, 1.1][lv], 0, 2.4, 1);
  },
  workshop(g, lv, fx) {   // 工房：つくえと 歯車の 板・部品の 箱 → ボール盤と 火花 → 光る 3D プリンター（鹿さんの頼み、2026-10-25）
    if (!lv) return empty(g);
    legs(g, 2.2, 1, 0.9, "#4A3A2E"); box(g, 2.2, 0.12, 1, "#8A6A4A", 0, 0.9, 0);
    box(g, 2.1, 1.05, 0.06, "#4B4560", 0, 1.25, -0.47);   // かべの 板
    [[-0.65, 0.2, "#E0662E"], [-0.15, 0.14, "#C9CED8"], [0.4, 0.18, "#FFB547"]].forEach(([x, r, c], i) => { const m = cyl(g, r, r, 0.05, c, x, 1.65, -0.42, 10); m.rotation.x = Math.PI / 2; m.position.y = 1.7 - (i % 2) * 0.25; if (lv >= 2) fx.push({ gear: m, s: i % 2 ? -1 : 1 }); });
    [["#E0662E", -0.75], ["#2EA8FF", -0.45], ["#22CC88", -0.15]].forEach(([c, x]) => box(g, 0.24, 0.12, 0.3, c, x, 1.02, 0.15));   // 部品の 箱
    box(g, 0.25, 0.18, 0.22, "#6A7088", 0.75, 1.02, 0.2);   // 万力
    if (lv >= 2) {   // ボール盤：柱と 頭、下で 火花
      const D = new THREE.Group(); D.position.set(1.45, 0, -0.1); g.add(D);
      box(D, 0.5, 0.08, 0.5, "#3E4658"); cyl(D, 0.05, 0.05, 1.6, "#9AA3B8", 0, 0.08, -0.12); box(D, 0.32, 0.3, 0.42, "#E0662E", 0, 1.35, 0); cyl(D, 0.02, 0.02, 0.3, "#C9CED8", 0, 1.05, 0.08);
      const sp = ball(D, 0.06, glow("#FFD38A", 2.5), 0, 0.95, 0.08, 6); fx.push({ flicker: sp });
    }
    if (lv >= 3) {   // 3D プリンター：わくと 光る ノズル
      const P = new THREE.Group(); P.position.set(-0.6, 0.96, -0.1); g.add(P);
      [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]].forEach(([x, z]) => box(P, 0.04, 0.7, 0.04, "#2B3040", x, 0, z)); box(P, 0.58, 0.04, 0.48, "#2B3040", 0, 0.7, 0);
      const nz = box(P, 0.1, 0.1, 0.1, glow("#FF8A3D", 2.2), 0, 0.45, 0); box(P, 0.24, 0.12, 0.24, glow("#FFB547", 0.8), 0, 0.02, 0); fx.push({ bob: nz });
    }
    lamp(g, "#FFB561", [0, 0.7, 1.1, 1.6][lv], 0, 2.2, 0.8);
  },
  sawmill(g, lv, fx) {   // 製材所（2026-11-11）：作業台と 丸のこ・原木の 山 → 段が 上がると 板の 山と 台が ふえる
    if (!lv) return empty(g);
    legs(g, 1.8, 0.9, 0.85, "#4A3A2E"); box(g, 1.8, 0.1, 0.9, "#9A7048", 0, 0.85, 0);
    const bl = cyl(g, 0.32, 0.32, 0.03, "#C9CED8", 0, 1.12, 0, 16); bl.rotation.x = Math.PI / 2; fx.push({ gear: bl, s: 3 });   // 丸のこ（まわる）
    box(g, 0.5, 0.18, 0.2, "#6A7088", 0, 0.95, 0.3);
    [[-1.35, 0.25], [-1.35, -0.1], [-1.35, 0.6]].forEach(([x, z], i) => rod(g, 0.13, 0.9, "#7A5636", x, 0.13 + (i === 2 ? 0.24 : 0), z - (i === 2 ? 0.18 : 0), "z"));   // 原木の 山
    if (lv >= 2) [0.08, 0.16, 0.24].forEach((y) => box(g, 0.9, 0.06, 0.32, "#D8B07A", 1.4, y, 0.1));   // 板の 山
    if (lv >= 3) box(g, 0.12, 0.2, 0.12, glow("#FFC98A", 1.2), 0.75, 0.95, -0.3);
    lamp(g, "#FFD9A0", [0, 0.6, 0.9, 1.2, 1.4][Math.min(4, lv)], 0, 2.1, 0.8);
  },
  mine(g, lv, fx) {   // 坑道：たて穴と 巻き上げ機・レール・トロッコ。Lv2 で 鉱石の 山、Lv3 で 光る 水晶（鹿さんの頼み、2026-10-25）
    if (!lv) return empty(g, 3.2, 2);
    box(g, 1.3, 0.02, 1.3, mat("#0B0910", { roughness: 1 }), -0.7, 0, -0.1);   // 穴
    [[-0.7, -0.78], [-0.7, 0.58]].forEach(([x, z]) => box(g, 1.5, 0.14, 0.14, "#7A5636", x, 0, z)); [[-1.42, -0.1], [0.02, -0.1]].forEach(([x, z]) => box(g, 0.14, 0.14, 1.5, "#7A5636", x, 0, z));
    [-1.35, -0.05].forEach((x) => { const m = box(g, 0.1, 1.9, 0.1, "#6B4A2E", x, 0, -0.1); m.rotation.z = x < -0.7 ? -0.12 : 0.12; });   // 巻き上げ機
    rod(g, 0.12, 1.4, "#8A6A4A", -0.7, 1.82, -0.1, "x"); cyl(g, 0.015, 0.015, 1.2, "#C9CED8", -0.7, 0.62, -0.1, 4);   // つな
    const bk = cyl(g, 0.16, 0.12, 0.26, "#6A7088", -0.7, 0.55, -0.1, 8); fx.push({ bucket: bk });
    [-0.25, 0.25].forEach((z) => rod(g, 0.025, 1.8, "#9AA3B8", 0.9, 0.04, z, "x"));   // レール
    for (let x = 0.15; x < 1.8; x += 0.3) box(g, 0.08, 0.04, 0.7, "#5B4636", x, 0, 0);
    const C = new THREE.Group(); C.position.set(1.1, 0.12, 0); g.add(C);   // トロッコ
    box(C, 0.7, 0.4, 0.55, "#6A7088"); [[-0.22, -0.28], [0.22, -0.28], [-0.22, 0.28], [0.22, 0.28]].forEach(([x, z]) => { const w = cyl(C, 0.09, 0.09, 0.05, "#2B3040", x, -0.04, z, 8); w.rotation.x = Math.PI / 2; });
    [["#8F9AAA", -0.15, 0.1], ["#A0522D", 0.12, -0.08], ["#C9CED8", 0.05, 0.14]].forEach(([c, x, z]) => ball(C, 0.13, c, x, 0.44, z, 5));
    if (lv >= 2) [["#7A8299", 1.45, 0.75], ["#A0522D", 1.75, 0.55], ["#C98A3A", 1.6, 0.9]].forEach(([c, x, z], i) => ball(g, 0.2 - i * 0.03, c, x, 0.12, z, 5));
    if (lv >= 3) [[-1.5, 0.75, "#8EE6FF"], [-1.25, 0.85, "#B197FC"], [0.3, -0.85, "#8EE6FF"]].forEach(([x, z, c], i) => { const m = cyl(g, 0, 0.1, 0.45 - i * 0.08, glow(c, 1.6), x, 0, z, 5); fx.push({ flicker: m }); });
    box(g, 0.12, 0.2, 0.12, glow("#FFC98A", 1.4), 0.05, 1.5, -0.6); lamp(g, "#FFC98A", 0.7 + 0.3 * lv, -0.3, 1.8, 0.2, 4);
  },
};
// 畑の 畝 1 列（4 マス）。作物は 列ごとに 色を かえる。z：列の 位置
// 無線機（ビサイ諸島へ 行く 施設。Lv1 だけ）：木の つくえの 上の 古い 短波の 無線機・ヘッドホン・かべの アンテナ線と 小さな 海図
ST.radio = function radio(g, lv, fx) {
  if (!lv) return empty(g, 1.6, 0.9);
  legs(g, 1.4, 0.7, 0.78, "#5B4636"); box(g, 1.46, 0.08, 0.74, "#A8784A", 0, 0.78, 0);
  // 無線機の 箱（木の わくに 金ぞくの 前の 板）
  const R = new THREE.Group(); R.position.set(-0.18, 0.86, -0.08); g.add(R);
  box(R, 0.78, 0.44, 0.36, "#8A6544"); const ant = cyl(R, 0.008, 0.012, 0.55, "#C9CED8", 0.33, 0.44, -0.1, 5); ant.rotation.z = -0.35; box(R, 0.72, 0.38, 0.02, "#3A3F4A", 0, 0.03, 0.18);
  // スピーカーの 網（左）：横の すじ
  box(R, 0.24, 0.26, 0.01, "#22262E", -0.2, 0.09, 0.195); for (let i = 0; i < 6; i++) box(R, 0.22, 0.012, 0.012, "#7A808C", -0.2, 0.11 + i * 0.04, 0.2);
  // 周波数の 窓（あたたかい 色）と 針、メーター（緑に ゆっくり 明滅）
  box(R, 0.34, 0.09, 0.012, glow("#FFC46A", 1.2), 0.15, 0.27, 0.195); box(R, 0.01, 0.08, 0.016, "#C8392E", 0.1, 0.275, 0.2);
  const meter = box(R, 0.13, 0.08, 0.012, glow("#5CFF8A", 1.7), 0.08, 0.13, 0.195); fx.push({ flicker: meter });
  ball(R, 0.025, glow("#5CFF8A", 1.7), 0.25, 0.17, 0.2, 6);
  // つまみ（大きい 選局の つまみと 小さい つまみ 3 こ）
  rod(R, 0.055, 0.04, "#2B2B33", 0.27, 0.1, 0.21, "z", 12); [-0.01, 0.1].forEach((x) => rod(R, 0.03, 0.035, "#C9CED8", x + 0.04, 0.06, 0.21, "z", 10));
  // ヘッドホン（つくえの 右）
  const H = new THREE.Group(); H.position.set(0.48, 0.86, 0.12); H.rotation.y = -0.4; g.add(H);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 16, Math.PI), mat("#2B2B33")); band.position.y = 0.04; band.rotation.x = -Math.PI / 2; H.add(band);
  [-1, 1].forEach((k) => cyl(H, 0.06, 0.06, 0.05, "#3A3F4A", 0.13 * k, 0, 0, 12)); [-1, 1].forEach((k) => cyl(H, 0.045, 0.045, 0.052, "#8E5A3A", 0.13 * k, 0.001, 0, 12));
  // メモと えんぴつ
  box(g, 0.22, 0.01, 0.16, "#F2E6D0", 0.42, 0.86, -0.18).rotation.y = 0.25; rod(g, 0.008, 0.16, "#FFC21A", 0.4, 0.875, -0.12, "x", 5);
  // アンテナ線：無線機の うしろから かべを のぼって、天井の 近くで 横に はしる（白い がいし つき）
  const W = mat("#C8814A", { emissive: "#6A3A1A", emissiveIntensity: 0.4 }), wz = -0.84;
  cyl(g, 0.02, 0.02, 0.6, W, -0.38, 1.3, wz); rod(g, 0.02, 0.3, W, -0.38, 1.3, wz + 0.15, "z", 5);
  cyl(g, 0.02, 0.02, 1.05, W, -0.38, 1.9, wz); rod(g, 0.02, 1.5, W, 0.05, 2.95, wz, "x", 5);
  [-0.38, 0.75].forEach((x) => ball(g, 0.045, "#F2EEE4", x, 2.95, wz, 6));
  // 小さな 海図（ビサイ諸島の かたち）：紙の 上に 本島と 小島 4 つ、北の 寺院に 赤い ピン
  const Mp = new THREE.Group(); Mp.position.set(0.38, 1.62, wz + 0.02); g.add(Mp);
  box(Mp, 0.66, 0.46, 0.02, "#7A5636", 0, -0.23); box(Mp, 0.6, 0.4, 0.022, "#CFE4F0", 0, -0.2);
  const isle = (r, sx, sy, x, y, c = "#6FAE5A") => { const b = ball(Mp, r, c, x, y, 0.016, 8); b.scale.set(sx, sy, 0.12); return b; };
  isle(0.1, 1.15, 0.9, 0.0, -0.02); isle(0.07, 0.6, 0.6, -0.2, 0.1, "#7A6E66"); isle(0.08, 0.6, 0.6, -0.16, 0.13, "#5A5058"); isle(0.06, 0.55, 0.7, 0.2, 0.12, "#9C8D7E"); isle(0.07, 0.8, 0.5, 0.2, -0.12, "#8FE6D8");
  ball(Mp, 0.015, "#E8393C", 0.0, 0.08, 0.03, 6);
  // いす
  cyl(g, 0.17, 0.17, 0.05, "#7A5236", -0.1, 0.46, 0.62, 12); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => box(g, 0.035, 0.46, 0.035, "#5B4636", -0.1 + i * 0.1, 0, 0.62 + j * 0.1));
  lamp(g, "#BFF2C8", [0, 0.6][lv], 0, 2.1, 0.8);
};

// サンプル保管庫（ボーダーゾーン専用の 設備。2026-11-27）：金ぞくの 保管棚の ガラス戸に 光る サンプルの びん（鉱物は だいだい・生体は みどり・遺物は 青）
// 段 1：棚 1 つ（びん 2 段）・段 2：びん 3 段と 横の 冷凍庫・段 3：冷凍庫の 上に 鑑定の 灯りと ルーペ・段 4：光る ふだ
ST.bzvault = function bzvault(g, lv, fx) {
  if (!lv) return empty(g, 1.8, 0.9);
  const C = new THREE.Group(); C.position.set(-0.3, 0, 0); g.add(C);
  box(C, 1.1, 1.95, 0.04, "#3A4054", 0, 0, -0.26); [-0.53, 0.53].forEach((x) => box(C, 0.04, 1.95, 0.56, "#4E566E", x, 0, 0));   // 中が 見える ように 板で 組む（せなか・よこ）
  box(C, 1.1, 0.08, 0.56, "#4E566E"); box(C, 1.14, 0.08, 0.6, "#3A4054", 0, 1.95, 0); box(C, 1.02, 0.02, 0.5, glow("#DDF2FF", 0.8), 0, 1.86, 0);   // 下・天板・中の 明かり
  for (let i = 0; i < 7; i++) box(C, 0.14, 0.06, 0.02, i % 2 ? "#1E2230" : "#E8B23A", -0.42 + i * 0.14, 1.84, 0.285);   // 黄と 黒の しま（危ない 物の 印）
  box(C, 1.0, 1.62, 0.02, mat("#CDE8FF", { transparent: true, opacity: 0.22, roughness: 0.1 }), 0, 0.14, 0.29);   // ガラス戸
  box(C, 0.03, 0.3, 0.04, "#C9CED8", 0.42, 0.8, 0.31);   // 取っ手
  const COL = ["#FF9A3C", "#7CFF8A", "#6AC8FF", "#C69CFF"], rows = lv >= 2 ? 3 : 2;
  for (let r = 0; r < 3; r++) {
    const y = 0.2 + r * 0.55; box(C, 1.0, 0.04, 0.5, "#6A7290", 0, y, 0);   // たな
    if (r >= rows) continue;
    for (let k = 0; k < 4; k++) { const c = COL[(r + k) % COL.length], x = -0.36 + k * 0.24;
      cyl(C, 0.07, 0.07, 0.26, mat("#E8F4FF", { transparent: true, opacity: 0.35, roughness: 0.1 }), x, y + 0.04, 0.02, 10);   // びん
      const liq = cyl(C, 0.055, 0.055, 0.17, glow(c, 1.3), x, y + 0.05, 0.02, 10); cyl(C, 0.075, 0.075, 0.04, "#2B3040", x, y + 0.3, 0.02, 10);   // 中身と ふた
      if (lv >= 3 && (r + k) % 3 === 0) fx.push({ flicker: liq }); }
  }
  if (lv >= 2) {   // 冷凍庫：白い 箱・青く 光る 線・霜
    const F = new THREE.Group(); F.position.set(0.68, 0, 0.02); g.add(F);
    box(F, 0.62, 0.78, 0.54, "#C9CED8"); box(F, 0.64, 0.06, 0.56, "#AEB5C2", 0, 0.78, 0);
    box(F, 0.5, 0.05, 0.02, glow("#8EE8FF", 2), 0, 0.62, 0.28); box(F, 0.12, 0.08, 0.02, "#3A4054", 0.18, 0.45, 0.28);
    [[-0.18, 0.12], [0.05, -0.1], [0.2, 0.16]].forEach(([x, z]) => box(F, 0.12, 0.02, 0.1, mat("#EAF6FF", { emissive: "#BFE8FF", emissiveIntensity: 0.4 }), x, 0.84, z));
    if (lv >= 3) {   // 鑑定の 灯り（うでの ついた ランプ）と ルーペ
      cyl(F, 0.08, 0.1, 0.04, "#2B3040", -0.15, 0.84, -0.1, 10); const arm = box(F, 0.03, 0.42, 0.03, "#2B3040", -0.15, 0.88, -0.1); arm.rotation.z = -0.35;
      const head = cyl(F, 0.06, 0.11, 0.1, "#2B3040", -0.02, 1.22, -0.1, 10); head.rotation.z = 0.6; ball(F, 0.05, glow("#FFE6B0", 2.2), 0.0, 1.17, -0.1, 8);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 16), mat("#C9A06A")); ring.position.set(0.16, 0.86, 0.1); ring.rotation.x = -Math.PI / 2; F.add(ring);
      rod(F, 0.012, 0.12, "#5B4636", 0.27, 0.86, 0.12, "x", 6);
    }
  }
  if (lv >= 4) box(C, 0.56, 0.08, 0.02, glow("#FFC21A", 1.8), 0, 2.08, 0.2);   // 光る ふだ
  lamp(g, "#BFE8FF", [0, 0.6, 0.9, 1.1, 1.3][lv], 0, 2.3, 0.9);
};

// 個人ロッカー（2026-12-01。なかまを 派遣に 送る 枠）：金ぞくの 2 段の ロッカー。**扉の 数 ＝ 枠の 数**（lv は 段ではなく 本当の Lv 1〜9。hideout-room.html が わたす）
// 扉ごとに 空気穴・番号の ふだ・取っ手。1 枠に なかま 2 体（Lv4）から 前に 木の ベンチ・3 体（Lv5）から 上に かばん・Lv7 から 番号が 光る・Lv9 で 上に 光る 帯
ST.locker = function locker(g, lv, fx) {
  if (!lv) return empty(g, 1.7, 0.9);
  const SL = [0, 1, 2, 3, 3, 3, 4, 5, 6, 7][Math.min(9, lv)], cols = Math.max(1, Math.ceil(SL / 2)), W = 0.36, H = 0.92, x0 = -((cols - 1) * W) / 2;
  const body = "#4F5F9E", door = "#6C7FC4", dark = "#1E2238";
  box(g, cols * W + 0.06, 0.1, 0.5, dark, 0, 0, 0);   // 台
  for (let c = 0; c < cols; c++) {
    const x = x0 + c * W;
    box(g, W - 0.02, H * 2 + 0.06, 0.46, body, x, 0.1, -0.02);   // 箱
    for (let r = 0; r < 2; r++) {
      const k = c * 2 + (1 - r), y = 0.14 + r * (H + 0.02), live = k < SL;   // k：枠の 番号（左の 上から）。枠より 多い 扉（7 枠の 8 まいめ）は 色を 落とす
      box(g, W - 0.08, H - 0.04, 0.02, live ? door : "#3A4266", x, y, 0.22);
      for (let v = 0; v < 3; v++) box(g, W - 0.18, 0.018, 0.022, dark, x, y + H - 0.2 - v * 0.05, 0.225);   // 空気穴
      if (live) {
        const plate = box(g, 0.1, 0.06, 0.022, lv >= 7 ? glow("#DDE6FF", 1.4) : "#D9DEEA", x - 0.08, y + H - 0.4, 0.226);   // 番号の ふだ
        if (lv >= 7 && k % 3 === 0) fx.push({ flicker: plate });
        box(g, 0.03, 0.12, 0.03, "#C9CED8", x + 0.11, y + 0.36, 0.235);   // 取っ手
      }
    }
  }
  box(g, cols * W + 0.06, 0.05, 0.52, dark, 0, H * 2 + 0.16, 0);   // 天板
  if (lv >= 4) {   // 木の ベンチ（なかまが 2 体 から）
    box(g, cols * W - 0.1, 0.07, 0.3, "#A9784A", 0, 0.42, 0.62); [-1, 1].forEach((i) => box(g, 0.06, 0.42, 0.24, "#6B4A2E", (i * (cols * W - 0.3)) / 2, 0, 0.62));
  }
  if (lv >= 5) {   // かばん（なかまが 3 体）：上に のせた ダッフルバッグ
    [["#C8553D", -0.25], ["#3F8E6A", 0.2]].slice(0, cols > 1 ? 2 : 1).forEach(([c, x]) => { const b = cyl(g, 0.11, 0.11, 0.42, c, x * (cols > 1 ? 1 : 0), H * 2 + 0.32, 0, 10); b.rotation.z = Math.PI / 2; });
  }
  if (lv >= 9) box(g, cols * W - 0.06, 0.06, 0.02, glow("#8EA2FF", 1.8), 0, H * 2 + 0.12, 0.26);   // 光る 帯（いちばん 上の Lv）
  lamp(g, "#C8D2FF", lv >= 7 ? 0.9 : 0.5, 0, 2.3, 0.9);
};

// 置き場所：左の かべ（作業台・おやつ工房）、奥の かべ（研究所・地図室・救護室）、右（トレーニング室・倉庫）。はしごは 手前
const PLACE = {
  bench: { x: 0.9, z: 3.2, r: Math.PI / 2 }, snack: { x: 0.9, z: 7.2, r: Math.PI / 2 },
  lab: { x: 3.3, z: 0.9, r: 0 }, maproom: { x: 6.6, z: 1, r: 0 }, medic: { x: 9.9, z: 0.9, r: 0 },
  gym: { x: 10.3, z: 4.6, r: 0 }, storage: { x: 9.8, z: 8.2, r: 0 }, armory: { x: 4.4, z: 8.5, r: 0 },   // 武器庫：はしごの 左（おやつ工房と はしごの あいだ）
  workshop: { x: 0.9, z: -3, r: Math.PI / 2, dig: 1 },   // dig：その 場所が 掘れる 地下の 拡張の Lv（奥の かべの 向こう）
  mine: { x: 6, z: -10.4, r: 0, dig: 2 },
  sawmill: { x: 9.2, z: -4.6, r: 0, dig: 1 },   // 製材所（2026-11-11）：掘った 区画①の 右奥   // 坑道（③。畑は 2026-11-03 に 消した）
  radio: { x: 0.75, z: 5.2, r: Math.PI / 2 },   // 無線機：左の かべ（作業台と おやつ工房の あいだ）
  bzvault: { x: 10.9, z: 6.4, r: 0 },   // サンプル保管庫（2026-11-27）：右の はし（トレーニング室と 倉庫の あいだ。手前向き）。ボーダーゾーンが 開くまで 置かない（lv.off）
  locker: { x: 0.75, z: 9.18, r: Math.PI / 2 },   // 個人ロッカー（2026-12-01）：左手前の すみ（おやつ工房の 手前。右向き）。はしごの 右は 倉庫の 棚が 段 4 で のびるので あけて おく。ボーダーゾーンが 開くまで 置かない
};
// ゲームに 出て いる 施設だけ 置く（ビサイ諸島が 出る まで〈ISLAND_OPEN = 1〉は 無線機が FACILITIES に ないので 置かない・ふだも 出ない）
export const SPOTS = Object.fromEntries(Object.entries(PLACE).filter(([id]) => FACILITIES.some((f) => f.id === id)));
export const ROOM = { w: 12, d: 10, h: 3.4 };
const LOW = 0.9;   // 拡張の あとの 奥の かべの 高さ
// 地下の 拡張（鹿さんの決め、2026-10-25：いまの 部屋を 奥へ 広げる）。奥の かべ（z = 0）の 向こうへ Lv ごとに 6 マス
export const EXT = [0, 6, 12, 18];
export const DOOR = { x0: 4.4, x1: 5.5 };   // いまの 部屋から 奥への 入口（研究所と 地図室の あいだ）
export const areaOf = (dig = 0) => ({ x0: 0, x1: ROOM.w, z0: -EXT[Math.max(0, Math.min(3, dig))], z1: ROOM.d });

export function makeHideout(lv) {
  const g = new THREE.Group(), fx = [], dig = Math.max(0, Math.min(3, lv.dig || 0)), ext = EXT[dig];
  // ゆか（タイルの すじ）・かべ・はば木・パイプ
  box(g, ROOM.w, 0.2, ROOM.d, "#2B2838", ROOM.w / 2, -0.2, ROOM.d / 2);
  const lines = []; for (let i = 1; i < ROOM.w; i++) lines.push(i, 0.005, 0, i, 0.005, ROOM.d); for (let j = 1; j < ROOM.d; j++) lines.push(0, 0.005, j, ROOM.w, 0.005, j);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#3A3650" })));
  if (!dig) box(g, ROOM.w, ROOM.h, 0.25, "#363049", ROOM.w / 2, 0, -0.125);
  else {   // 奥の かべは 腰の 高さまで（ななめ上から 見ると 高い かべの 裏 4 マスが かくれる ため）・入口に 木の わく
    [[DOOR.x0 / 2, DOOR.x0], [(ROOM.w + DOOR.x1) / 2, ROOM.w - DOOR.x1]].forEach(([x, w]) => { box(g, w, LOW, 0.25, "#363049", x, 0, -0.125); box(g, w + 0.06, 0.08, 0.36, "#4A4466", x, LOW, -0.125); });
    [DOOR.x0 + 0.06, DOOR.x1 - 0.06].forEach((x) => box(g, 0.14, 2.4, 0.34, "#7A5636", x, 0, -0.125)); box(g, DOOR.x1 - DOOR.x0 + 0.1, 0.14, 0.34, "#7A5636", (DOOR.x0 + DOOR.x1) / 2, 2.32, -0.125);
    // 掘った 地面（土の 色）・岩の かべ・木の はり・あかり
    box(g, ROOM.w, 0.2, ext, "#2E2630", ROOM.w / 2, -0.2, -ext / 2);
    const dl = []; for (let i = 1; i < ROOM.w; i++) dl.push(i, 0.005, -ext, i, 0.005, 0); for (let j = 1; j < ext; j++) dl.push(0, 0.005, -j, ROOM.w, 0.005, -j);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dl, 3)); g.add(new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ color: "#3E3442" })));
    box(g, ROOM.w, ROOM.h, 0.3, "#3B3240", ROOM.w / 2, 0, -ext - 0.15); box(g, 0.3, ROOM.h, ext, "#352C3C", -0.15, 0, -ext / 2);
    for (let z = -6; z >= -ext; z -= 6) { box(g, 0.22, ROOM.h, 0.22, "#6B4A2E", 0.15, 0, z + 0.2); rod(g, 0.09, ROOM.w, "#6B4A2E", ROOM.w / 2, ROOM.h - 0.25, z + 0.2, "x"); }
    for (let k = 1; k <= dig; k++) lamp(g, "#FFC98A", 1.1, 6, 2.8, -6 * k + 3, 6.5);
  }
  box(g, 0.25, ROOM.h, ROOM.d, "#2F2A42", -0.125, 0, ROOM.d / 2);
  box(g, ROOM.w, 0.18, 0.06, "#4A4466", ROOM.w / 2, 0, 0.03); box(g, 0.06, 0.18, ROOM.d, "#4A4466", 0.03, 0, ROOM.d / 2);
  [[2.9, "#5A5470"], [3.12, "#6A6488"]].forEach(([y, c]) => { if (!dig) rod(g, 0.07, ROOM.w, c, ROOM.w / 2, y, 0.2, "x"); rod(g, 0.07, ROOM.d, c, 0.2, y, ROOM.d / 2, "z"); });
  // 部屋の まんなか：ケーブルと 箱、手前に はしご（上の ラウンジから 光が さす）
  box(g, 0.5, 0.4, 0.5, "#4A4466", 5.2, 0, 5).rotation.y = 0.4; box(g, 0.4, 0.3, 0.4, "#5A5470", 5.6, 0, 5.4).rotation.y = -0.2;
  const L = new THREE.Group(); L.position.set(6.6, 0, 8.9); g.add(L);
  [-0.3, 0.3].forEach((x) => box(L, 0.07, 3, 0.07, "#9AA3B8", x, 0, 0)); for (let y = 0.35; y < 3; y += 0.45) box(L, 0.6, 0.05, 0.06, "#C9CED8", 0, y, 0);
  cyl(g, 0.7, 0.9, 2.8, mat("#FFE6B0", { transparent: true, opacity: 0.08, emissive: "#FFE6B0", emissiveIntensity: 0.6, depthWrite: false }), 6.6, 0.2, 8.9, 16);
  lamp(g, "#FFE6B0", 1.4, 6.6, 3, 8.9, 5);
  // 施設
  const off = new Set(lv.off || []);   // まだ 開いて いない 施設（ボーダーゾーン専用 など）は 置かない
  for (const [id, sp] of Object.entries(SPOTS)) { if (!FACILITIES.some((f) => f.id === id) || (sp.dig || 0) > dig || off.has(id)) continue; const S = new THREE.Group(); S.position.set(sp.x + (sp.r ? 0.15 : 0), 0, sp.z + (sp.r ? 0 : 0.15)); S.rotation.y = sp.r; S.userData.id = id; g.add(S); ST[id](S, lv[id] || 0, fx); }
  g.userData.tick = (t) => fx.forEach((f) => {
    if (f.spin) f.spin.rotation.y = t * 0.8;
    if (f.gear) f.gear.rotation.y = t * 0.9 * f.s;
    if (f.bob) f.bob.scale.y = 1 + 0.03 * Math.sin(t * 2);
    if (f.swing) f.swing.rotation.z = 0.06 * Math.sin(t * 1.7);
    if (f.flicker) f.flicker.material.emissiveIntensity = 2 + 0.4 * Math.sin(t * 9) * Math.sin(t * 2.3);
    if (f.bucket) f.bucket.position.y = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9));
  });
  return g;
}
