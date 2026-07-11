"use client";

import { useRef } from "react";
import OrganicShapesBackground from "./OrganicShapesBackground";
import { useReveal } from "@/hooks/useReveal";
import { useCardTilt } from "@/hooks/useCardTilt";
import styles from "./organicShapes.module.css";

/**
 * LALA本編のセクション群。参考2サイト（creandoinc Wix / lala-nightwork Canva）の記載内容のみ。
 * 流れ: Problem → Service → Trainer → Strength → Achievement → Partner → Step → FAQ → About/Contact
 * カード群は「左から投げ込む」登場（useReveal / data-throw-group）。
 */
export default function ContentSections() {
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef);
  useCardTilt(rootRef);

  return (
    <div ref={rootRef}>
      {/* PROBLEM ── Canva: 当社が考える夜職業界の問題 */}
      <section id="problem" className={`${styles.sec} ${styles.secBeige}`}>
        <OrganicShapesBackground shapeCount={10} animationIntensity={0.7} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Problem</div>
            <div className={styles.secLabel} data-reveal>― 当社が考える夜職業界の問題 ―</div>
          </div>
          <p className={styles.secLead} data-reveal>
            夜職は、入り口は広いのに、出口がない。<br />
            「気づいたら何年も経っていた」「辞めたいのに辞められない」——そんな声を、私たちは何百人ものお客様から聞いてきました。<br /><br />
            健康を崩しても、見た目に悩んでも、将来が不安でも、誰も教えてくれない。LALAは、その“人生の詰まり”を解きたい。その先には、次の4つの「健康」を取り戻す道が続いています。
          </p>
          <div className={styles.healthType} data-throw-group>
            {[
              ["精神的な", "安定"],
              ["身体的な", "回復"],
              ["経済的な", "自立"],
              ["社会との", "つながり"],
            ].map(([a, b], i) => (
              <div className={styles.healthLine} data-throw key={i}>
                {a}<span className={styles.hl}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICE ── Canva: 当社サービス */}
      <section id="service" className={`${styles.sec} ${styles.secAqua}`}>
        <OrganicShapesBackground shapeCount={12} animationIntensity={0.75} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Service</div>
            <div className={styles.secLabel} data-reveal>― 当社サービス ―</div>
          </div>
          <div className={styles.featRows} data-throw-group>
            {[
              { no: "01", t: "夜職女性専門パーソナルジム", d: "「職業を隠せず通える」、ストレスと不安定なお気持ちに真摯に寄り添うジム。現金決済・自由な通い方など、夜職女性が通いやすいシステムを完備。", tag: "手ぶらでOK" },
              { no: "02", t: "夜職女性プロデュース", d: "専属のイメージコンサルタントが在籍。骨格／カラー／顔タイプ診断を活用し、「垢抜け」を目指したプロデュースを行います。", tag: "垢抜け診断" },
              { no: "03", t: "夜職女性専用コミュニティ『LALA+』", d: "「繋がり」と「学び」のサードプレイス。閉鎖的な夜職の世界で孤立をほどき、学びと仲間を得られる“もうひとつの居場所”です。", tag: "サードプレイス" },
            ].map((c) => (
              <div className={styles.featRow} data-throw key={c.no}>
                <div className={styles.featNo}>{c.no}</div>
                <div className={styles.featBody}>
                  <h3>{c.t}</h3>
                  <p>{c.d}</p>
                  <span className={styles.cardTag}>{c.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRAINER ── Wix: トレーナー紹介 */}
      <section id="trainer" className={`${styles.sec} ${styles.secPlain}`}>
        <OrganicShapesBackground shapeCount={8} animationIntensity={0.65} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Trainer</div>
            <div className={styles.secLabel} data-reveal>― トレーナー紹介 ―</div>
          </div>
          <div className={styles.trainerRow}>
            {/* ふわふわっと出てくる（data-reveal で柔らかくフェード＋常時ゆれ） */}
            <div data-reveal>
              <div className={styles.trainerPhoto}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/trainer.png" alt="パーソナルトレーナー RIKI" />
              </div>
            </div>
            <div data-reveal>
              <div className={styles.trainerName}>PERSONAL TRAINER<b>RIKI</b></div>
              <p className={styles.secLead} style={{ marginTop: 24 }}>
                パーソナルトレーナーのRIKIです。おかげさまで、これまで100名以上の方を理想のカラダへ導いてきました。<br /><br />
                私自身、パーソナルジムはどこも金額が高く、経済的な理由で諦めて独学でトレーニングを続けてきました。だからこそ、これからジムに行きたいという方に同じ思いをさせたくない。LALAは、これまでのパーソナルの常識を覆し、限界までコストを抑えました。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STRENGTH ── Wix: 3つの特徴 */}
      <section id="strength" className={`${styles.sec} ${styles.secBeige}`}>
        <OrganicShapesBackground shapeCount={9} animationIntensity={0.7} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Strength</div>
            <div className={styles.secLabel} data-reveal>― 3つの特徴 ―</div>
          </div>
          <div className={styles.strList} data-throw-group>
            {[
              { no: "01", t: "月収アップを実現", d: "痩せて、キレイになって、稼ぐ。理想のカラダづくりが、そのまま月収アップにつながります。",
                icon: (<svg viewBox="0 0 24 24"><line x1="5" y1="20" x2="5" y2="14" /><line x1="10" y1="20" x2="10" y2="11" /><line x1="15" y1="20" x2="15" y2="8" /><polyline points="13 8 15.5 5.5 18 8" /></svg>) },
              { no: "02", t: "手ぶらで行ける", d: "ウェア・ウォーターサーバーはもちろん、ヘアアイロンやボディシート等のアメニティ、プロテインまで完備。手ぶらでOK。",
                icon: (<svg viewBox="0 0 24 24"><line x1="3" y1="12" x2="6" y2="12" /><rect x="6" y="8.4" width="3.2" height="7.2" rx="1" /><line x1="9.2" y1="12" x2="14.8" y2="12" /><rect x="14.8" y="8.4" width="3.2" height="7.2" rx="1" /><line x1="18" y1="12" x2="21" y2="12" /></svg>) },
              { no: "03", t: "非日常的な空間", d: "日常を忘れて自分と向き合える、非日常的な空間をご用意しています。",
                icon: (<svg viewBox="0 0 24 24"><path d="M6 11V9.5A2.5 2.5 0 0 1 8.5 7h7A2.5 2.5 0 0 1 18 9.5V11" /><path d="M5.5 11A2 2 0 0 0 4 13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2 2 2 0 0 0-1.5-1.9" /><line x1="6.5" y1="15" x2="6.5" y2="17.5" /><line x1="17.5" y1="15" x2="17.5" y2="17.5" /></svg>) },
            ].map((c) => (
              <div className={styles.strRow} data-throw key={c.no}>
                <div className={styles.strLeft}>
                  <div className={styles.strBlob} />
                  <span className={`${styles.strDot} ${styles.d1}`} />
                  <span className={`${styles.strDot} ${styles.d2}`} />
                  <span className={`${styles.strDot} ${styles.d3}`} />
                  <div className={styles.strIcon}>{c.icon}</div>
                </div>
                <div className={styles.strBody}>
                  <h3>{c.t}</h3>
                  <div className={styles.strDivider}><i /><b /></div>
                  <p>{c.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ACHIEVEMENT ── Canva: 実績・事例・お客様の声 */}
      <section id="achievement" className={`${styles.sec} ${styles.secAqua}`}>
        <OrganicShapesBackground shapeCount={10} animationIntensity={0.7} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Achievement</div>
            <div className={styles.secLabel} data-reveal>― 実績・事例・お客様の声 ―</div>
          </div>
          <div className={styles.stats} data-throw-group>
            <div className={styles.stat} data-throw><div className="n">4<span style={{ fontSize: 24 }}>年</span></div><div className="l">パーソナルジム創業</div></div>
            <div className={styles.stat} data-throw><div className="n">500<span style={{ fontSize: 24 }}>名</span></div><div className="l">これまでのサポート実績（約）</div></div>
            <div className={styles.stat} data-throw><div className="n">5000<span style={{ fontSize: 24 }}>件+</span></div><div className="l">延べサポート件数</div></div>
          </div>
          <p className={styles.secLead} data-reveal style={{ marginTop: "5vh" }}>
            新宿で2店舗に加え、都内の出張パーソナルを運営。オンラインパーソナルでは場所に捉われないサービスを提供しています。<br />
            筋トレソープ嬢・伊織様が、LaLaのアンバサダーに就任いたしました。
          </p>
        </div>
      </section>

      {/* PARTNER ── Canva: 提携先企業様・事業者様 */}
      <section id="partner" className={`${styles.sec} ${styles.secAqua}`}>
        <OrganicShapesBackground shapeCount={9} animationIntensity={0.7} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Partner</div>
            <div className={styles.secLabel} data-reveal>― 提携先企業様・事業者様 ―</div>
          </div>
          <div className={styles.tags} data-throw-group>
            <span className={styles.tag} data-throw>昼ドリ様 ― 夜職経験者の昼職転職を完全無料サポート</span>
            <span className={styles.tag} data-throw>やさしいグループ様 ― 五反田でM性感・風俗エステ・オナクラ3店舗</span>
            <span className={styles.tag} data-throw>STUDIO145 まな様 ― ナイトワーカーのお困りごと解決</span>
            <span className={styles.tag} data-throw>ティナ様 ― 写メ日記・自撮り講師／撮影会</span>
          </div>
        </div>
      </section>

      {/* STEP ── Wix: ご利用の流れ */}
      <section id="step" className={`${styles.sec} ${styles.secBeige}`}>
        <OrganicShapesBackground shapeCount={9} animationIntensity={0.7} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>Step</div>
            <div className={styles.secLabel} data-reveal>― パーソナルご利用の流れ ―</div>
          </div>
          <div className={styles.flow} data-throw-group>
            {[
              ["公式LINEから予約", "まずは公式LINEからご予約ください。"],
              ["ジムに来店", "手ぶらでOK。ご来店をお待ちしています。"],
              ["契約", "ご納得いただいたうえでご契約いただきます。"],
            ].map(([h, p], i) => (
              <div className={styles.flowStep} data-throw key={i}>
                <span className={styles.flowBadge}>STEP {i + 1}</span>
                <h4>{h}</h4>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ── Wix: よくある質問 */}
      <section id="faq" className={`${styles.sec} ${styles.secPlain}`}>
        <OrganicShapesBackground shapeCount={8} animationIntensity={0.65} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <div className={styles.secHead}>
            <div className={styles.secEye} data-reveal>FAQ</div>
            <div className={styles.secLabel} data-reveal>― よくある質問 ―</div>
          </div>
          <div className={styles.acc} data-throw-group>
            {[
              ["お支払い方法は何がありますか？", "現金・クレジットカード・交通系に対応しています。"],
              ["持ち物は何が必要ですか？", "手ぶらでOKです。ウェア・ウォーターサーバーはもちろん、ヘアアイロンやボディシート等のアメニティ、プロテインもご用意しています。"],
              ["入会金はかかりますか？", "大手のような入会金は頂いておりません。レッスン代のみ頂いています。"],
              ["どんな人が通っていますか？", "お客様の9割は夜職（特に風俗）の方です。"],
              ["どれくらいの頻度で来たら痩せますか？", "最速で痩せたいなら週2回。初心者で習慣にしたい方は週1回からがベストです。"],
            ].map(([q, a], i) => (
              <details className={styles.accItem} data-throw key={i}>
                <summary>{q}</summary>
                <div className={styles.accBody}>{a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT / CONTACT ── Canva: 会社情報 + 予約 */}
      <footer id="contact" className={styles.footer}>
        <OrganicShapesBackground shapeCount={8} animationIntensity={0.6} enableScrollTransition={false} />
        <div className={styles.secInner}>
          <h2 className={styles.ctaTitle} data-reveal>
            “今だけじゃない未来”を、<br />ここから描きはじめる。
          </h2>
          <div className={styles.ctaWrap}>
            <button className={styles.ctaBtn} data-reveal>予約・お問い合わせ →</button>
          </div>

          <dl className={styles.companyRows} data-throw-group>
            <div className={styles.companyRow} data-throw><dt>会社名</dt><dd>株式会社LALA</dd></div>
            <div className={styles.companyRow} data-throw><dt>新宿本店</dt><dd>〒160-0021 東京都新宿区歌舞伎町2-2-20 グランドメゾン歌舞伎町901</dd></div>
            <div className={styles.companyRow} data-throw><dt>五反田店</dt><dd>〒141-0031 東京都品川区西五反田2-9-7 ドルミ五反田アンメゾン 203号室</dd></div>
            <div className={styles.companyRow} data-throw><dt>電話番号</dt><dd>03-6823-4869</dd></div>
            <div className={styles.companyRow} data-throw><dt>メール</dt><dd>riki_fukumoto@nighteork-lala.com</dd></div>
          </dl>
          <div className={styles.copyright}>© 株式会社LALA</div>
        </div>
      </footer>
    </div>
  );
}
