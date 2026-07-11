"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * スクロール登場アニメーション。
 * - [data-reveal] … 下からふわっとフェードイン（見出し・リード文）
 * - [data-throw-group] の中の [data-throw] … 左から順番に投げ込まれる（カード群）
 * gsap.context で StrictMode / アンマウント安全。prefers-reduced-motion 対応。
 */
export function useReveal(rootRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // 見出し等（immediateRender:false ＝ 未発火時は正位置・可視のまま）
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.from(el, {
          y: 34,
          autoAlpha: 0,
          duration: reduce ? 0.4 : 1,
          ease: "power3.out",
          immediateRender: false,
          overwrite: "auto",
          scrollTrigger: { trigger: el, start: "top 90%" },
        });
      });

      // カード群：左から順番に投げ込む（immediateRender:false ＝ 未発火なら中央の正位置に留まる）
      gsap.utils.toArray<HTMLElement>("[data-throw-group]", root).forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-throw]");
        if (!items.length) return;
        gsap.from(items, {
          x: reduce ? 0 : -140,
          y: reduce ? 20 : 28,
          rotation: reduce ? 0 : -9,
          scale: reduce ? 1 : 0.9,
          autoAlpha: 0,
          duration: reduce ? 0.4 : 0.9,
          ease: reduce ? "power1.out" : "back.out(1.4)",
          stagger: reduce ? 0 : 0.12,
          immediateRender: false,
          overwrite: "auto",
          scrollTrigger: { trigger: group, start: "top 85%" },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef]);
}
