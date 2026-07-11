"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { mulberry32, type ShapeConfig } from "@/lib/shapes";

gsap.registerPlugin(ScrollTrigger);

// 検証用：ブラウザのDevToolsから gsap を触れるように公開（本番では削除可）
if (typeof window !== "undefined") {
  (window as any).__gsap = gsap;
  (window as any).__ST = ScrollTrigger;
}

type Options = {
  intensity?: number;
  enableScroll?: boolean;
};

/**
 * 図形の「常時ふわふわ（float）」「呼吸する変形（morph）」「スクロール連動の再配置」を仕込む。
 * - float は .js-float（x/y/rotation/scale）、morph は .js-morph（scaleX/scaleY/borderRadius）に分離＝競合なし。
 * - 色ごとに揺れ幅・速度を変え、開始遅延をランダムに。
 * - gsap.context で Strict Mode の二重実行もアンマウントも安全にクリーンアップ。
 * - GSAP起動時は親へ .gsapActive を付与し、CSSフォールバックを解除。
 * - prefers-reduced-motion では常時アニメを止める（CSS側でも停止）。
 */
export function useOrganicShapesAnimation(
  rootRef: RefObject<HTMLElement>,
  shapes: ShapeConfig[],
  { intensity = 1, enableScroll = true }: Options = {}
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const roots = gsap.utils.toArray<HTMLElement>("[data-organic-shape]", root);
      // 検証用：取得できた図形数
      // eslint-disable-next-line no-console
      console.log("[organic-shapes] targets:", roots.length);
      if (roots.length === 0) return;
      if (reduce) return; // reduced-motion は変形などを行わない（idleはCSS側で停止）

      // ※ idle浮遊はCSS(.js-float)が常時担当。GSAPは「変形・パララックス・スクロール」を担当。
      roots.forEach((el, i) => {
        const s = shapes[i];
        if (!s) return;
        const morph = el.querySelector<HTMLElement>(".js-morph");
        const rng = mulberry32(i * 13 + 7);
        const R = (a: number, b: number) => a + rng() * (b - a);
        const blue = s.color === "blue";

        // 呼吸する変形（大きく拡大縮小＋形も変わる）
        if (morph) {
          gsap.to(morph, {
            borderRadius: s.radius2,
            scaleX: R(0.8, 1.25),
            scaleY: R(0.78, 1.22),
            rotation: blue ? R(-8, 8) : R(-6, 6),
            duration: R(4, 9) / s.speed,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: R(0, 2.5),
          });
        }
      });

      // メタボール・クラスターの円をゆっくり漂わせ、接近⇄分離＝結合が動いて見える
      gsap.utils.toArray<HTMLElement>(".js-cluster-circle", root).forEach((el, i) => {
        const rng = mulberry32(i * 29 + 3);
        const R = (a: number, b: number) => a + rng() * (b - a);
        gsap.to(el, {
          x: R(-60, 60) * intensity,
          y: R(-54, 54) * intensity,
          scale: R(0.8, 1.25),
          duration: R(4, 8),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: R(0, 2.5),
        });
      });

      // 3Dカメラ：スクロールで奥行き方向にシーンが進む（丸が手前へ迫ってくる）
      const scene = root.querySelector<HTMLElement>(".js-scene");
      const sectionEl = root.closest("section, footer") || root;
      if (scene) {
        gsap.fromTo(
          scene,
          { z: -40, rotationY: -4 },
          {
            z: 130,
            rotationY: 4,
            ease: "none",
            scrollTrigger: { trigger: sectionEl, start: "top bottom", end: "bottom top", scrub: 0.8 },
          }
        );
      }

      // スクロール連動の再配置（上部は画面外へ / 下部大型は拡大 / 中央小型は左右へ分かれる）
      if (enableScroll) {
        roots.forEach((el, i) => {
          const s = shapes[i];
          if (!s) return;
          let toX = 0;
          let toY = 0;
          let toScale = 1;
          let toRot = 0;
          let toOpacity: number | null = null;

          if (s.top < 26) {
            toY = -240;
            toRot = s.color === "blue" ? 10 : -8;
            toOpacity = 0.08;
          } else if (s.top > 58 && s.layer === "large") {
            toScale = 1.2;
            toY = 40;
            toRot = 6;
          } else {
            toX = s.left < 50 ? -150 : 150;
            toScale = 1.08;
            toRot = s.left < 50 ? -6 : 6;
          }

          gsap.to(el, {
            x: toX,
            y: toY,
            scale: toScale,
            rotation: toRot,
            ...(toOpacity != null ? { opacity: toOpacity } : {}),
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        });
      }
    }, rootRef);

    return () => {
      root.classList.remove("gsapActive");
      ctx.revert();
    };
  }, [rootRef, shapes, intensity, enableScroll]);
}
