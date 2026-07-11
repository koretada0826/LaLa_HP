"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import OrganicShapesBackground from "./OrganicShapesBackground";
import styles from "./organicShapes.module.css";

/**
 * ヒーロー。読み込み後の順番：
 *  1. 背景図形がゆっくり現れる → 2. 見出しが1行ずつ下からフェード
 *  → 3. サブコピー → 4. CTA。1文字ずつ激しく動かさず上品に。
 */
export default function GentleHero() {
  const rootRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const bg = rootRef.current?.querySelector<HTMLElement>(`.${styles.bgRoot}`);
      const lines = gsap.utils.toArray<HTMLElement>(".js-head-line");
      const sub = rootRef.current?.querySelector<HTMLElement>(".js-sub");
      const cta = rootRef.current?.querySelector<HTMLElement>(".js-cta");

      if (reduce) {
        gsap.set([bg, ...lines, sub, cta].filter(Boolean), { opacity: 1, y: 0 });
        return;
      }

      // 初期状態
      gsap.set(bg, { opacity: 0 });
      gsap.set(lines, { yPercent: 120, opacity: 0 });
      gsap.set([sub, cta], { y: 30, opacity: 0 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.to(bg, { opacity: 1, duration: 1.6, ease: "power2.out" })
        .to(
          lines,
          { yPercent: 0, opacity: 1, duration: 1.25, stagger: 0.16 },
          0.5
        )
        .to(sub, { y: 0, opacity: 1, duration: 1.1 }, "-=0.6")
        .to(cta, { y: 0, opacity: 1, duration: 1.0 }, "-=0.7");
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.hero}>
      {/* z-index: 大型・中小図形 → テキスト → ヘッダー の順（CSSで管理） */}
      <div ref={bgRef}>
        <OrganicShapesBackground />
      </div>

      <header className={styles.header}>
        <div className={styles.logo}>milk.</div>
        <nav className={styles.nav}>
          <a href="#works">WORKS</a>
          <a href="#about">ABOUT</a>
          <a href="#service">SERVICE</a>
          <a href="#news">NEWS</a>
          <a href="#contact">CONTACT</a>
          <span className={styles.navDots}>
            <span /><span /><span /><span /><span /><span /><span /><span /><span />
          </span>
        </nav>
      </header>

      <div className={styles.inner}>
        <h1 className={styles.heading}>
          <span className={styles.headLine}>
            <span className="js-head-line">Designing</span>
          </span>
          <span className={styles.headLine}>
            <span className="js-head-line">gentle moments.</span>
          </span>
        </h1>
        <p className={`${styles.sub} js-sub`}>やさしい体験を、デザインする。</p>
        <a className={`${styles.cta} js-cta`} href="#works">
          <span className="line" />
          VIEW WORKS
          <span className="arrow">→</span>
        </a>
      </div>

      <div className={styles.scrollHint}>
        <span className="bar" />
        SCROLL
      </div>
    </section>
  );
}
