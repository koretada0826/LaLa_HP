import NeonIntro from "@/components/NeonIntro";
import ConceptSection from "@/components/ConceptSection";
import ContentSections from "@/components/ContentSections";

export default function Home() {
  return (
    <main>
      {/* 導入：Blenderネオン街を駆け抜け → 白い光（水色×ベージュの図形）→ LaLa */}
      <NeonIntro />

      {/* LALA本編：柔らかい水色×ベージュの有機的な世界（背景は1枚の連続グラデ＝継ぎ目なし） */}
      <div className="lightWorld">
        <ConceptSection />
        <ContentSections />
      </div>
    </main>
  );
}
