"use client";

import { useEffect, type RefObject } from "react";

/**
 * カードがカーソルに合わせて立体的に傾く（3Dチルト）。
 * [data-tilt] を対象に、マウス位置から rotateX/rotateY + translateZ を与える。
 * タッチ端末・reduced-motion では無効。アンマウントでリスナー破棄。
 */
export function useCardTilt(rootRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-tilt]"));
    const cleanups: Array<() => void> = [];

    cards.forEach((card) => {
      let raf = 0;
      const onEnter = () => {
        // transitionはホバー中だけ。GSAP登場アニメ(data-throw)と競合させない
        card.style.transition = "transform .14s ease-out, box-shadow .5s ease";
      };
      const onMove = (e: MouseEvent) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform =
            `perspective(720px) rotateY(${(px * 11).toFixed(2)}deg) rotateX(${(-py * 11).toFixed(2)}deg) translateZ(16px)`;
        });
      };
      const onLeave = () => {
        cancelAnimationFrame(raf);
        card.style.transition = "transform .45s ease, box-shadow .5s ease";
        card.style.transform = "perspective(720px) rotateY(0deg) rotateX(0deg) translateZ(0px)";
        // 戻り切ったらtransform/transitionを消してGSAPに影響を残さない
        window.setTimeout(() => {
          card.style.transition = "";
          card.style.transform = "";
        }, 480);
      };
      card.addEventListener("mouseenter", onEnter);
      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        card.removeEventListener("mouseenter", onEnter);
        card.removeEventListener("mousemove", onMove);
        card.removeEventListener("mouseleave", onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [rootRef]);
}
