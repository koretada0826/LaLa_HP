"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./organicShapes.module.css";

type Props = {
  /** トランジションを発火させる次セクションのセレクタ（例: "#works"） */
  targetSelector: string;
};

/**
 * セクション切り替え時、ベージュの大型ブロブがゆっくり拡大して画面を覆い、
 * 縮小して次セクションを現す。単純なフェードではなく「図形が覆う」トランジション。
 * 覆う色は真っ白ではなくミルクティーベージュ(#F5EFE6)。
 */
export default function SectionTransition({ targetSelector }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blob = blobRef.current;
    const root = rootRef.current;
    if (!blob || !root) return;

    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);
      const target = document.querySelector(targetSelector);
      if (!target) return;

      if (reduce) return; // reduced-motion では覆いを出さない

      // 画面を覆うのに必要な最大スケール（対角）を算出
      const cover = () => {
        const size = Math.max(window.innerWidth, window.innerHeight);
        const base = 0.6 * Math.min(window.innerWidth, window.innerHeight); // .transitionBlob = 60vmax
        return (size * 2.4) / base;
      };

      ScrollTrigger.create({
        trigger: target,
        start: "top 85%",
        end: "top -15%",
        scrub: 1,
        onUpdate: (self) => {
          const p = self.progress;
          const visible = p > 0.015 && p < 0.985;
          root.style.visibility = visible ? "visible" : "hidden";
          const max = cover();
          // 前半で覆い、後半で縮小して次セクションを現す
          const s =
            p < 0.5
              ? gsap.utils.mapRange(0, 0.5, 0, max, p)
              : gsap.utils.mapRange(0.5, 1, max, 0, p);
          gsap.set(blob, { scale: s, rotation: p * 46 });
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [targetSelector]);

  return (
    <div ref={rootRef} className={styles.transition} aria-hidden="true">
      <div ref={blobRef} className={styles.transitionBlob} />
    </div>
  );
}
