"use client";

import { useEffect, useRef } from "react";
import OrganicShapesBackground from "./OrganicShapesBackground";
import { useReveal } from "@/hooks/useReveal";
import { useCardTilt } from "@/hooks/useCardTilt";
import styles from "./organicShapes.module.css";

const ICONS = [
  // 身体的：芽/植物
  (<svg viewBox="0 0 24 24" key="i0"><path d="M12 21v-8" /><path d="M12 13c-3.6 0-6.2-2.3-6.2-5.6C9.4 7.4 12 9.7 12 13z" /><path d="M12 13c3.6 0 6.2-2.3 6.2-5.6C14.6 7.4 12 9.7 12 13z" /></svg>),
  // 精神的：ハート
  (<svg viewBox="0 0 24 24" key="i1"><path d="M20.8 6.6a4.6 4.6 0 0 0-6.5 0L12 8.9l-2.3-2.3a4.6 4.6 0 1 0-6.5 6.5l2.3 2.3L12 21.9l6.5-6.5 2.3-2.3a4.6 4.6 0 0 0 0-6.5z" /></svg>),
  // 社会的：人々
  (<svg viewBox="0 0 24 24" key="i2"><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" /><circle cx="10" cy="8" r="3.2" /><path d="M19 20v-1.5a3.5 3.5 0 0 0-2.6-3.4" /><path d="M15.6 5a3.2 3.2 0 0 1 0 6.1" /></svg>),
  // 経済的：右肩上がりグラフ
  (<svg viewBox="0 0 24 24" key="i3"><polyline points="3 17 9.5 10.5 13.5 14.5 21 7" /><polyline points="15 7 21 7 21 13" /></svg>),
];

const CARDS = [
  { no: "01", title: "身体的自立", desc: "専属トレーナーが伴走。痩せて、キレイになって、健康な身体を取り戻す。" },
  { no: "02", title: "精神的自立", desc: "職業を隠さず通える安心の環境で、心の安定と自己肯定を育てる。" },
  { no: "03", title: "社会的自立", desc: "仲間と学びのつながりで、閉じた世界から社会へ踏み出す。" },
  { no: "04", title: "経済的自立", desc: "“稼ぐ力”を土台に、将来への選択肢を自分の手で広げていく。" },
];

export default function ConceptSection() {
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef);
  useCardTilt(rootRef);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const popWrap = root.querySelector<HTMLElement>("[data-pop-words]");
    if (!popWrap) return;
    const pio = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          popWrap.querySelectorAll<HTMLElement>("[data-pop]").forEach((w, i) => {
            setTimeout(() => w.classList.add(styles.in), 180 + i * 430);
          });
          pio.disconnect();
        }
      }),
      { threshold: 0.4 }
    );
    pio.observe(popWrap);
    return () => pio.disconnect();
  }, []);

  return (
    <section ref={rootRef} id="concept" className={styles.lalaConcept}>
      <OrganicShapesBackground shapeCount={14} animationIntensity={0.85} enableScrollTransition={false} />

      <div className={styles.inner}>
        <div className={styles.cEyebrow} data-reveal>Concept</div>
        <div className={styles.cLabel} data-reveal>コンセプト</div>

        <div className={styles.popWords} data-pop-words>
          <span className={styles.pop} data-pop>痩せて！</span>
          <span className={styles.pop} data-pop>キレイになって！</span>
          <span className={styles.pop} data-pop>稼ぐ！</span>
        </div>
        <p className={styles.cSub} data-reveal>
          そして、<b>身体的・精神的・社会的・経済的</b>——4つの「自立」を目指す。<br />
          LALAは、夜職で生きる女性が“今だけじゃない未来”を描くための場所です。
        </p>

        <div className={styles.iGrid} data-throw-group>
          {CARDS.map((c, i) => (
            <div className={styles.icard} data-throw data-tilt key={c.no}>
              <div className={styles.icardWave} />
              <div className={styles.icardIcon}>
                {ICONS[i]}
                <span className={`${styles.iconDot} ${styles.dotA}`} />
                <span className={`${styles.iconDot} ${styles.dotB}`} />
              </div>
              <div className={styles.icardNo}>{c.no}</div>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <div className={styles.icardBtn}>→</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
