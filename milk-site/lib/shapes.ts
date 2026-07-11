// 背景の有機的な図形の定義。
// SSRと初期クライアント描画がズレないよう、配置は「決定的（固定値）」にする。
// アニメーションの揺れ幅だけを、色ごとの範囲に沿って乱数で与える（フック側で seed から算出）。

export type ShapeColor = "blue" | "beige";
export type ShapeLayer = "large" | "mid" | "small";

export interface ShapeConfig {
  id: string;
  color: ShapeColor;
  /** CSS変数トークン名（例: --blue-main）*/
  shade: string;
  w: number;
  h: number;
  /** 親に対する % 位置（図形の左上）。負や100超で画面外へはみ出す */
  left: number;
  top: number;
  rotate: number;
  /** 有機的な角丸（初期） */
  radius: string;
  /** 形状変化の到達先の角丸 */
  radius2: string;
  opacity: number;
  layer: ShapeLayer;
  originX: number;
  originY: number;
  /** アニメ速度倍率（0.85〜1.25） */
  speed: number;
  /** パララックスの奥行き（0=遠/動かない 〜 1=近/よく動く） */
  depth: number;
}

// 少し歪んだ、左右非対称の有機的角丸プリセット
const BLOB = [
  "58% 42% 47% 53% / 46% 54% 43% 57%",
  "63% 37% 55% 45% / 52% 44% 56% 48%",
  "42% 58% 63% 37% / 60% 38% 62% 40%",
  "48% 52% 40% 60% / 57% 43% 55% 45%",
  "55% 45% 52% 48% / 44% 58% 42% 56%",
  "40% 60% 58% 42% / 50% 50% 48% 52%",
];
const CIRCLE = "50%";
const CBLOB = "46% 54% 55% 45% / 52% 46% 54% 48%"; // 円が呼吸する時の到達先
const CAPSULE = "999px";

// ヒーローの初期配置。添付画像を基準に、四隅・端へ大型をはみ出させ、
// 全体に「丸」を密に散らす（中央左のコピー帯は薄めの図形だけに）。
export const HERO_SHAPES: ShapeConfig[] = [
  // --- 大型（画面端からはみ出す）---
  { id: "l1", color: "beige", shade: "--beige-main", w: 660, h: 430, left: 6,   top: -20, rotate: -8, radius: BLOB[0], radius2: BLOB[3], opacity: 1,    layer: "large", originX: 40, originY: 60, speed: 1.0, depth: 0.35 },
  { id: "l2", color: "blue",  shade: "--blue-main",  w: 470, h: 440, left: -14, top: -16, rotate: 6,  radius: BLOB[2], radius2: BLOB[1], opacity: 1,    layer: "large", originX: 60, originY: 55, speed: 1.05,depth: 0.4 },
  { id: "l3", color: "blue",  shade: "--blue-main",  w: 560, h: 520, left: 66,  top: 60,  rotate: -4, radius: BLOB[1], radius2: BLOB[4], opacity: 1,    layer: "large", originX: 45, originY: 40, speed: 0.9, depth: 0.3 },
  { id: "l4", color: "beige", shade: "--beige-main", w: 600, h: 470, left: 24,  top: 72,  rotate: 5,  radius: BLOB[3], radius2: BLOB[0], opacity: 1,    layer: "large", originX: 50, originY: 35, speed: 0.95,depth: 0.32 },
  { id: "l5", color: "blue",  shade: "--blue-deep",  w: 340, h: 430, left: 84,  top: 22,  rotate: 8,  radius: BLOB[4], radius2: BLOB[2], opacity: 0.95, layer: "large", originX: 40, originY: 50, speed: 1.1, depth: 0.45 },
  { id: "l6", color: "beige", shade: "--beige-deep", w: 430, h: 400, left: -12, top: 44,  rotate: -6, radius: BLOB[2], radius2: BLOB[1], opacity: 0.9,  layer: "large", originX: 55, originY: 45, speed: 1.0, depth: 0.38 },

  // --- 中型 ---
  { id: "m1", color: "blue",  shade: "--blue-main",  w: 150, h: 150, left: 19, top: 40, rotate: 0,  radius: CIRCLE,  radius2: CBLOB,   opacity: 1,    layer: "mid", originX: 50, originY: 50, speed: 1.1, depth: 0.6 },
  { id: "m2", color: "beige", shade: "--beige-deep", w: 210, h: 150, left: 39, top: 9,  rotate: -6, radius: BLOB[1], radius2: BLOB[4], opacity: 0.95, layer: "mid", originX: 55, originY: 45, speed: 1.0, depth: 0.55 },
  { id: "m3", color: "blue",  shade: "--blue-light", w: 92,  h: 200, left: 7,  top: 55, rotate: 4,  radius: CAPSULE, radius2: BLOB[0], opacity: 0.95, layer: "mid", originX: 50, originY: 55, speed: 1.15,depth: 0.6 },
  { id: "m4", color: "beige", shade: "--beige-main", w: 205, h: 185, left: 61, top: 34, rotate: 7,  radius: BLOB[0], radius2: BLOB[2], opacity: 1,    layer: "mid", originX: 45, originY: 50, speed: 0.95,depth: 0.5 },
  { id: "m5", color: "beige", shade: "--beige-light",w: 185, h: 120, left: 15, top: 79, rotate: -5, radius: BLOB[4], radius2: BLOB[3], opacity: 0.9,  layer: "mid", originX: 50, originY: 50, speed: 1.05,depth: 0.58 },
  { id: "m6", color: "blue",  shade: "--blue-main",  w: 200, h: 140, left: 78, top: 72, rotate: 5,  radius: BLOB[1], radius2: BLOB[0], opacity: 0.95, layer: "mid", originX: 50, originY: 50, speed: 1.0, depth: 0.52 },
  { id: "m7", color: "beige", shade: "--beige-main", w: 160, h: 160, left: 50, top: 82, rotate: 0,  radius: CIRCLE,  radius2: CBLOB,   opacity: 0.95, layer: "mid", originX: 50, originY: 50, speed: 1.1, depth: 0.6 },
  { id: "m8", color: "blue",  shade: "--blue-light", w: 150, h: 150, left: 88, top: 48, rotate: 0,  radius: CIRCLE,  radius2: CBLOB,   opacity: 0.9,  layer: "mid", originX: 50, originY: 50, speed: 1.05,depth: 0.55 },

  // --- 小型（40〜90px）---
  { id: "s1",  color: "blue",  shade: "--blue-deep",  w: 72, h: 72, left: 31, top: 71, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 1,    layer: "small", originX: 50, originY: 50, speed: 1.2, depth: 0.9 },
  { id: "s2",  color: "beige", shade: "--beige-deep", w: 58, h: 58, left: 52, top: 21, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.9,  layer: "small", originX: 50, originY: 50, speed: 1.15,depth: 0.95 },
  { id: "s3",  color: "blue",  shade: "--blue-main",  w: 66, h: 66, left: 74, top: 13, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 1,    layer: "small", originX: 50, originY: 50, speed: 1.25,depth: 0.9 },
  { id: "s4",  color: "beige", shade: "--beige-main", w: 84, h: 70, left: 70, top: 66, rotate: 6, radius: BLOB[2],radius2: BLOB[1],opacity: 0.95, layer: "small", originX: 50, originY: 50, speed: 1.1, depth: 0.85 },
  { id: "s5",  color: "blue",  shade: "--blue-light", w: 50, h: 50, left: 45, top: 61, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.85, layer: "small", originX: 50, originY: 50, speed: 1.2, depth: 1.0 },
  { id: "s6",  color: "beige", shade: "--beige-light",w: 56, h: 56, left: 12, top: 24, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.9,  layer: "small", originX: 50, originY: 50, speed: 1.15,depth: 0.9 },
  { id: "s7",  color: "blue",  shade: "--blue-main",  w: 64, h: 64, left: 58, top: 48, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.85, layer: "small", originX: 50, originY: 50, speed: 1.2, depth: 0.95 },
  { id: "s8",  color: "beige", shade: "--beige-deep", w: 48, h: 48, left: 34, top: 30, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.82, layer: "small", originX: 50, originY: 50, speed: 1.25,depth: 1.0 },
  { id: "s9",  color: "blue",  shade: "--blue-light", w: 90, h: 46, left: 82, top: 36, rotate: 0, radius: CAPSULE,radius2: BLOB[4],opacity: 0.9,  layer: "small", originX: 50, originY: 50, speed: 1.15,depth: 0.85 },
  { id: "s10", color: "beige", shade: "--beige-main", w: 70, h: 70, left: 26, top: 12, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.95, layer: "small", originX: 50, originY: 50, speed: 1.1, depth: 0.9 },
  { id: "s11", color: "blue",  shade: "--blue-deep",  w: 44, h: 44, left: 64, top: 78, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.85, layer: "small", originX: 50, originY: 50, speed: 1.25,depth: 1.0 },
  { id: "s12", color: "beige", shade: "--beige-light",w: 60, h: 60, left: 92, top: 62, rotate: 0, radius: CIRCLE, radius2: CBLOB, opacity: 0.9,  layer: "small", originX: 50, originY: 50, speed: 1.1, depth: 0.9 },
];

// メタボール（同色同士が接近して結合して見える）クラスター。
export interface MetaballCluster {
  id: string;
  color: ShapeColor;
  shade: string;
  left: number;
  top: number;
  circles: { dx: number; dy: number; r: number }[];
}

export const HERO_CLUSTERS: MetaballCluster[] = [
  {
    id: "cb", color: "blue", shade: "--blue-main", left: 50, top: 47,
    circles: [{ dx: -34, dy: 0, r: 46 }, { dx: 30, dy: 12, r: 40 }, { dx: 6, dy: -34, r: 30 }],
  },
  {
    id: "cg", color: "beige", shade: "--beige-main", left: 33, top: 27,
    circles: [{ dx: -30, dy: 6, r: 40 }, { dx: 28, dy: -6, r: 34 }, { dx: 2, dy: 30, r: 26 }],
  },
  {
    id: "cb2", color: "blue", shade: "--blue-light", left: 84, top: 84,
    circles: [{ dx: -26, dy: 0, r: 36 }, { dx: 24, dy: 10, r: 30 }, { dx: 0, dy: -26, r: 24 }],
  },
];

// 小さな決定的乱数（seed からアニメの揺れ幅を作る）
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
