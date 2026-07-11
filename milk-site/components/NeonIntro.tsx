"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import OrganicShapesBackground from "./OrganicShapesBackground";
import styles from "./NeonIntro.module.css";
import shapeStyles from "./organicShapes.module.css";

/**
 * 導入演出：Blenderで組んだ歌舞伎町風ネオン街を駆け抜け → 白い光へ突入 → 「LaLa」が落下。
 * その後スクロールで、下の柔らかい水色×ベージュの世界（LALA本編）へ。
 */
export default function NeonIntro() {
  const rootRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const whiteoutRef = useRef<HTMLDivElement>(null);
  const heroShapesRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    document.documentElement.classList.add("intro-locked"); // イントロ中はスクロール禁止

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05030a);
    scene.fog = new THREE.FogExp2(0x0a0512, 0.021);

    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 3.2, 56);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.85, 0.5, 0.28);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    // --- ネオン看板テクスチャ ---
    const NEON = ["#ff2d95", "#b026ff", "#ff2b2b", "#ff6ec7", "#00e5ff", "#ffcc33", "#ff5e7a", "#8a2be2"];
    const VWORDS = ["美 人", "華 恋", "恋", "夜", "会 員 制", "歌 舞 伎 町", "ホ ス ト", "千 恋", "舞", "花", "月 夜", "恋 空 間"];
    const HWORDS = ["club", "LOUNGE", "BAR", "SNACK", "KARAOKE", "MEMBERS", "華恋", "美人", "CLUB", "VIP", "24H", "営業中"];
    const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0];

    function verticalSign() {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 768;
      const x = c.getContext("2d")!;
      const col = pick(NEON);
      x.fillStyle = "#080209"; x.fillRect(0, 0, 256, 768);
      x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 40;
      x.strokeRect(22, 22, 212, 724);
      const word = pick(VWORDS).split(" ");
      x.textAlign = "center"; x.textBaseline = "middle";
      const fs = Math.min(150, 620 / word.length);
      const step = 700 / word.length;
      word.forEach((ch, i) => {
        const y = 60 + step * (i + 0.5);
        x.font = `700 ${fs}px "Hiragino Sans","Yu Gothic",sans-serif`;
        x.shadowBlur = 30; x.shadowColor = col; x.fillStyle = col; x.fillText(ch, 128, y);
        x.shadowBlur = 6; x.fillStyle = "#fff5fb";
        x.font = `700 ${fs * 0.9}px "Hiragino Sans","Yu Gothic",sans-serif`; x.fillText(ch, 128, y);
      });
      return { tex: new THREE.CanvasTexture(c), aspect: 256 / 768 };
    }
    function boxSign() {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 260;
      const x = c.getContext("2d")!;
      const col = pick(NEON);
      x.fillStyle = "#0a0206"; x.fillRect(0, 0, 512, 260);
      x.strokeStyle = col; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 34;
      x.strokeRect(16, 16, 480, 228);
      x.shadowBlur = 30; x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = `700 120px "Playfair Display","Hiragino Sans",serif`;
      x.fillText(pick(HWORDS), 256, 130);
      return { tex: new THREE.CanvasTexture(c), aspect: 512 / 260 };
    }
    function makeSign(type: "v" | "h") {
      const s = type === "v" ? verticalSign() : boxSign();
      const h = type === "v" ? 3.2 + Math.random() * 2.5 : 1.4 + Math.random() * 0.8;
      const geo = new THREE.PlaneGeometry(h * s.aspect, h);
      const mat = new THREE.MeshBasicMaterial({ map: s.tex, transparent: true });
      mat.toneMapped = false;
      return new THREE.Mesh(geo, mat);
    }

    const world = new THREE.Group();
    scene.add(world);

    // --- Blenderの実ビル群 ---
    const loader = new GLTFLoader();
    loader.load("/city.glb", (gltf) => {
      const city = gltf.scene;
      city.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if ((o as THREE.Mesh).isMesh && m) {
          if (/win_warm/.test(m.name)) m.emissiveIntensity = 7;
          else if (/win_cool/.test(m.name)) m.emissiveIntensity = 6;
          else if (/shop/.test(m.name)) m.emissiveIntensity = 6;
          else if (/concrete/.test(m.name)) m.color.multiplyScalar(2.2);
          if (m.emissive && (m.emissiveIntensity || 0) > 1.5) m.toneMapped = false;
        }
      });
      world.add(city);
    });

    // --- 照明 ---
    scene.add(new THREE.AmbientLight(0x2a2240, 2.4));
    scene.add(new THREE.HemisphereLight(0x3a2a55, 0x0a0510, 1.1));
    const spill: [number, number][] = [[0xff3aa0, 46], [0x00d0ff, 34], [0xff2b6a, 22], [0xb060ff, 10]];
    for (const [c, z] of spill) {
      const pl = new THREE.PointLight(c, 120, 34, 1.6);
      pl.position.set((z % 20 > 10 ? -1 : 1) * 3.5, 6.5, z);
      scene.add(pl);
    }

    // --- 看板を通り沿いに ---
    const reflMat = () => new THREE.MeshBasicMaterial({ color: 0xff66c4, transparent: true, opacity: 0.1 });
    for (let z = 50; z > 0; z -= 2.4) {
      for (const side of [-1, 1]) {
        if (Math.random() < 0.6) {
          const m = makeSign(Math.random() < 0.7 ? "v" : "h");
          m.position.set(side * 5.25, 1.6 + Math.random() * 9, z);
          m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          world.add(m);
        }
        if (Math.random() < 0.5) {
          const p = makeSign("v");
          p.position.set(side * (4.5 + Math.random() * 0.6), 1.5 + Math.random() * 8.5, z - 0.6);
          world.add(p);
          const r = p.clone(); r.material = reflMat();
          r.position.y = -p.position.y * 0.55; r.scale.y = -1.6; world.add(r);
        }
      }
    }

    // --- 通りの奥の白い光 ---
    function glowTex() {
      const c = document.createElement("canvas"); c.width = c.height = 128;
      const x = c.getContext("2d")!;
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.7)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
    }
    const lightSprite = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 13),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    lightSprite.material.toneMapped = false;
    lightSprite.position.set(0, 4.5, -13); scene.add(lightSprite);

    for (let z = 48; z > 0; z -= 13) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff2cc }));
      (g.material as THREE.MeshBasicMaterial).toneMapped = false;
      g.position.set((Math.random() < 0.5 ? -1 : 1) * 4.6, 9.5, z); scene.add(g);
    }

    // --- タイムライン ---
    const clock = new THREE.Clock();
    const START_Z = 56, END_Z = -6, FLY_DUR = 6.0;
    let phase: "fly" | "logo" = "fly";
    let lettersFired = false;
    const whiteout = whiteoutRef.current!;
    const logo = logoRef.current!;
    const letters = Array.from(logo.querySelectorAll<HTMLElement>("[data-ltr]"));

    const target = { x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      target.x = e.clientX / window.innerWidth - 0.5;
      target.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("mousemove", onMove);

    const easeInPow = (t: number) => t * t * t;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    let mouseX = 0;

    function fireLetters() {
      logo.classList.add(styles.show);
      // 演出完了：3Dキャンバスを消し、ヒーロー全体を白に。
      // 下の「光の世界」も白始まりなので、境目なく溶け込む。
      if (rootRef.current) rootRef.current.style.background = "#ffffff";
      if (mountRef.current) mountRef.current.style.display = "none";
      letters.forEach((l, i) => setTimeout(() => l.classList.add(styles.drop), i * 380));
      setTimeout(() => {
        taglineRef.current?.classList.add(styles.in);
        scrollBtnRef.current?.classList.add(styles.in);
        document.documentElement.classList.remove("intro-locked");
      }, letters.length * 380 + 700);
    }

    let raf = 0;
    function animate() {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (phase === "fly") {
        const p = Math.min(t / FLY_DUR, 1);
        camera.position.z = lerp(START_Z, END_Z, easeInPow(p));
        camera.position.x = Math.sin(t * 0.8) * 0.35 + lerp(0, target.x, 0.06) * 2.2;
        camera.position.y = 3.2 + Math.sin(t * 1.3) * 0.12 - target.y * 0.8;
        camera.lookAt(0, 3.4, camera.position.z - 20);
        if (p > 0.72) {
          const k = (p - 0.72) / 0.28;
          lightSprite.scale.setScalar(1 + k * 14);
          bloom.strength = 0.85 + k * 2.2;
          renderer.toneMappingExposure = 1.05 + k * 1.2;
          const wo = Math.max(0, (k - 0.55) / 0.45);
          whiteout.style.opacity = String(wo);
          if (heroShapesRef.current) heroShapesRef.current.style.opacity = String(wo * 0.5);
        }
        if (p >= 1 && !lettersFired) {
          lettersFired = true; phase = "logo";
          whiteout.style.opacity = "1";
          if (heroShapesRef.current) heroShapesRef.current.style.opacity = "0.5";
          fireLetters();
        }
      }
      mouseX = lerp(mouseX, target.x, 0.05);
      world.rotation.y = mouseX * 0.03;
      composer.render();
    }
    animate();

    // 検証用：街の途中でフレーム固定（本番では削除可）
    (window as any).__neonScrub = (z = 30) => {
      phase = "logo";
      camera.position.set(0, 3.4, z);
      camera.lookAt(0, 3.6, z - 20);
      whiteout.style.opacity = "0";
      renderer.toneMappingExposure = 1.05;
      bloom.strength = 0.85;
      composer.render();
      return "z=" + z;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      document.documentElement.classList.remove("intro-locked");
      renderer.dispose();
      composer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, []);

  const scrollToContent = () => {
    document.getElementById("concept")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={rootRef} className={styles.heroNeon}>
      <div ref={mountRef} className={styles.canvasMount} />
      <div className={styles.vignette} />
      <div ref={whiteoutRef} className={styles.whiteout} />
      {/* 白い光の中に浮かぶ、水色×ミルクティーベージュの柔らかい図形 */}
      <div ref={heroShapesRef} className={shapeStyles.heroShapes}>
        <OrganicShapesBackground shapeCount={10} animationIntensity={0.8} enableScrollTransition={false} />
      </div>
      <div ref={logoRef} className={styles.logo}>
        <div className={styles.word}>
          <span className={styles.ltr} data-ltr>L</span>
          <span className={styles.ltr} data-ltr>a</span>
          <span className={styles.ltr} data-ltr>L</span>
          <span className={styles.ltr} data-ltr>a</span>
        </div>
        <div ref={taglineRef} className={styles.tagline}>〜 キャリアに選択肢を 〜</div>
      </div>
      <button ref={scrollBtnRef} className={styles.scrollBtn} onClick={scrollToContent} aria-label="スクロール">
        <span className={styles.sbText}>SCROLL</span>
        <span className={styles.sbChev} />
      </button>
    </section>
  );
}
