"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

/**
 * マウス移動に合わせて図形をわずかにパララックス。
 * - レイヤーごとに移動量・方向を変える（小=大きめ / 大=小さめ、交互に逆方向）。
 * - quickTo で 0.8〜1.5秒かけて遅れて滑らかに追従（直接追従しない）。
 * - モバイル(coarse pointer)・reduced-motion では無効。
 */
export function useMouseParallax(
  rootRef: RefObject<HTMLElement>,
  enabled = true
) {
  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return;

    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray<HTMLElement>(".js-parallax", root);
      const setters = layers.map((el, i) => {
        // 奥行き（data-depth）が大きいほど大きく動く（近くの図形ほど敏感）
        const depth = parseFloat(el.closest("[data-organic-shape]")?.getAttribute("data-depth") || "0.6");
        const amt = 5 + depth * 18; // 約6〜23px
        const dir = i % 2 === 0 ? 1 : -1;
        const dur = 0.9 + (i % 4) * 0.2; // 0.9〜1.5秒（遅れて追従）
        return {
          x: gsap.quickTo(el, "x", { duration: dur, ease: "power2.out" }),
          y: gsap.quickTo(el, "y", { duration: dur, ease: "power2.out" }),
          amt,
          dir,
        };
      });

      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        setters.forEach((s) => {
          s.x(nx * s.amt * s.dir);
          s.y(ny * s.amt * s.dir * -1);
        });
      };
      window.addEventListener("mousemove", onMove, { passive: true });
      return () => window.removeEventListener("mousemove", onMove);
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef, enabled]);
}
