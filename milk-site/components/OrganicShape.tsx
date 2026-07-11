import type { CSSProperties } from "react";
import type { ShapeConfig } from "@/lib/shapes";
import styles from "./organicShapes.module.css";

type Props = {
  shape: ShapeConfig;
  index: number;
  hideMobile?: boolean;
};

/**
 * 1つの有機的図形。
 * 4層のネスト（scroll / parallax / float / morph）で、各層が別々のtransformだけを担当し、
 * GSAPアニメーション同士の競合を避ける。見た目の本体は最内の .morph。
 * GSAP未起動時のフォールバック用に .js-float へ CSS変数（--fdur/--fdelay）を渡す。
 */
export default function OrganicShape({ shape, index, hideMobile }: Props) {
  // 奥行き：depthでZ位置を決める（近い=手前へ）。遠い丸は軽くボカして被写界深度を出す
  const z = Math.round((shape.depth - 0.6) * 200);
  const rootStyle: CSSProperties = {
    left: `${shape.left}%`,
    top: `${shape.top}%`,
    width: shape.w,
    height: shape.h,
    opacity: shape.opacity,
    transform: `translateZ(${z}px)`,
    filter: shape.depth < 0.5 ? `blur(${((0.5 - shape.depth) * 7).toFixed(1)}px)` : undefined,
  };
  // 常時ふわふわ（CSS）の周期・遅延・パターン。図形ごとに変えて動きをずらす。
  const floatStyle: CSSProperties = {
    ["--fdur" as any]: `${(6.5 + (index % 5) * 1.0) / shape.speed}s`,
    ["--fdelay" as any]: `${(index % 7) * 0.3}s`,
    animationName: ["organicFloatA", "organicFloatB", "organicFloatC"][index % 3],
  };
  const morphStyle: CSSProperties = {
    ["--shape-color" as any]: `var(${shape.shade})`,
    borderRadius: shape.radius,
    transformOrigin: `${shape.originX}% ${shape.originY}%`,
  };

  return (
    <div
      className={`${styles.shape}${hideMobile ? " js-hide-mobile" : ""}`}
      data-organic-shape
      data-id={shape.id}
      data-color={shape.color}
      data-layer={shape.layer}
      data-speed={shape.speed}
      data-depth={shape.depth}
      style={rootStyle}
    >
      <div className={`${styles.parallax} js-parallax`}>
        <div className={`${styles.float} js-float`} style={floatStyle}>
          <div
            className={`${styles.morph} js-morph ${shape.layer === "large" ? styles.soft : ""}`}
            style={morphStyle}
          />
        </div>
      </div>
    </div>
  );
}
