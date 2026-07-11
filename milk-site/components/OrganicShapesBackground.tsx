"use client";

import { useMemo, useRef, type CSSProperties } from "react";
import OrganicShape from "./OrganicShape";
import { HERO_SHAPES, HERO_CLUSTERS, type ShapeConfig } from "@/lib/shapes";
import { useOrganicShapesAnimation } from "@/hooks/useOrganicShapesAnimation";
import { useMouseParallax } from "@/hooks/useMouseParallax";
import styles from "./organicShapes.module.css";

export type OrganicShapesBackgroundProps = {
  blueColor?: string;
  beigeColor?: string;
  shapeCount?: number;
  animationIntensity?: number;
  enableParallax?: boolean;
  enableMetaball?: boolean;
  enableScrollTransition?: boolean;
  className?: string;
};

// モバイルで間引く図形（PC比 約30%減）
const MOBILE_HIDE = new Set(["s2", "s5", "s6", "s8", "s11", "s12", "m2", "m5", "m8"]);

export default function OrganicShapesBackground({
  blueColor,
  beigeColor,
  shapeCount,
  animationIntensity = 1,
  enableParallax = true,
  enableMetaball = true,
  enableScrollTransition = true,
  className,
}: OrganicShapesBackgroundProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const shapes: ShapeConfig[] = useMemo(
    () => (shapeCount ? HERO_SHAPES.slice(0, shapeCount) : HERO_SHAPES),
    [shapeCount]
  );

  useOrganicShapesAnimation(rootRef, shapes, {
    intensity: animationIntensity,
    enableScroll: enableScrollTransition,
  });
  useMouseParallax(rootRef, enableParallax);

  // 色の上書き（propsが来た時だけCSS変数を差し替え）
  const rootStyle: CSSProperties = {};
  if (blueColor) (rootStyle as any)["--blue-main"] = blueColor;
  if (beigeColor) (rootStyle as any)["--beige-main"] = beigeColor;

  return (
    <div
      ref={rootRef}
      className={`${styles.bgRoot}${className ? ` ${className}` : ""}`}
      style={rootStyle}
      aria-hidden="true"
    >
      {/* メタボール用 goo フィルター（同色図形が接近時に柔らかく結合） */}
      <svg className={styles.svgDefs} aria-hidden="true">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            {/* 元図形を上に載せて輪郭が過度にぼやけないように */}
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* 3Dシーン層（perspectiveの中で奥行きを持つ） */}
      <div className={`${styles.scene} js-scene`}>
        {/* 通常の図形 */}
        {shapes.map((s, i) => (
          <OrganicShape key={s.id} shape={s} index={i} hideMobile={MOBILE_HIDE.has(s.id)} />
        ))}

        {/* メタボール・クラスター（同色のみ結合） */}
        {enableMetaball &&
          HERO_CLUSTERS.map((c) => (
            <div
              key={c.id}
              className={`${styles.cluster} js-float`}
              style={{ left: `${c.left}%`, top: `${c.top}%` }}
            >
              {c.circles.map((ci, idx) => (
                <span
                  key={idx}
                  className={`${styles.clusterCircle} js-cluster-circle`}
                  style={{
                    ["--shape-color" as any]: `var(${c.shade})`,
                    width: ci.r * 2,
                    height: ci.r * 2,
                    left: ci.dx,
                    top: ci.dy,
                    marginLeft: -ci.r,
                    marginTop: -ci.r,
                  }}
                />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
