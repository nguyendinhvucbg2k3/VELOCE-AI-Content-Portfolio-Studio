import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PartyPopper, RotateCcw, Sparkles, Wand2 } from 'lucide-react';

export type StudioThemeMode = 'pastel-clay' | 'sakura-kawaii' | 'veloce-midnight';

interface Props {
  theme: StudioThemeMode;
  warehouseCount: number;
  streakDay: number;
  streakTarget: number;
  activeStatusText?: string;
  isWorking?: boolean;
}

const THEME_3D_PALETTES: Record<
  StudioThemeMode,
  {
    bgGradient: string;
    slab: number;
    floor: number;
    rug: number;
    ambient: number;
    cardClass: string;
    textClass: string;
  }
> = {
  'pastel-clay': {
    bgGradient: 'linear-gradient(180deg, #E0F2FE 0%, #FFF9F2 55%, #FFE8F0 100%)',
    slab: 0xfdebd0,
    floor: 0xfff9f2,
    rug: 0xdbeafe,
    ambient: 0xfff8f0,
    cardClass: 'bg-white/90 text-slate-900 border-slate-900/90',
    textClass: 'text-slate-900',
  },
  'sakura-kawaii': {
    bgGradient: 'linear-gradient(180deg, #FFE4EC 0%, #FFF5F7 52%, #FCE7F3 100%)',
    slab: 0xfbcfe8,
    floor: 0xfff5f7,
    rug: 0xfef3c7,
    ambient: 0xfff1f5,
    cardClass: 'bg-white/92 text-rose-950 border-rose-900/80',
    textClass: 'text-rose-950',
  },
  'veloce-midnight': {
    bgGradient: 'linear-gradient(180deg, #081226 0%, #0F1D3A 58%, #1A1438 100%)',
    slab: 0x1e293b,
    floor: 0x0f172a,
    rug: 0x1e3a8a,
    ambient: 0xcbd5e1,
    cardClass: 'bg-slate-900/85 text-white border-sky-400/50',
    textClass: 'text-white',
  },
};

const AGENTS_META = [
  { id: 'hook', name: 'Bé Hook', task: 'đang viết mở đầu 3s...', color: 0xff8fab, hex: '#FF8FAB', pos: [-1.7, 0.35, -0.55] as [number, number, number] },
  { id: 'edit', name: 'Bé Edit', task: 'đang dựng 3D & ảnh pro max...', color: 0xc084fc, hex: '#C084FC', pos: [-0.7, 0.35, 0.48] as [number, number, number] },
  { id: 'kaizen', name: 'Bé Kaizen', task: 'đang đọc insights & comment...', color: 0xffd166, hex: '#FFD166', pos: [0.15, 0.35, 1.38] as [number, number, number] },
  { id: 'script', name: 'Bé Kịch bản', task: 'đang viết flow FB + LinkedIn...', color: 0x5eead4, hex: '#5EEAD4', pos: [1.05, 0.35, 0.55] as [number, number, number] },
  { id: 'topic', name: 'Bé Chủ đề', task: 'đang quản lý kho 30 ngày...', color: 0x38bdf8, hex: '#38BDF8', pos: [1.65, 0.35, -0.3] as [number, number, number] },
];

function createChibiBot(colorHex: number): THREE.Group {
  const group = new THREE.Group();

  // Pastel desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.32, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.55 })
  );
  desk.position.set(0, -0.35, 0.55);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);

  // Monitor frame + glowing screen
  const monFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.32, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  monFrame.position.set(0, -0.05, 0.55);
  monFrame.castShadow = true;
  group.add(monFrame);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.24),
    new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.65 })
  );
  screen.position.set(0, -0.05, 0.51);
  group.add(screen);

  // Clay capsule body
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.05 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.28, 12, 24), bodyMat);
  body.position.set(0, 0.05, 0);
  body.castShadow = true;
  group.add(body);

  // Big chibi clay head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.36 })
  );
  head.position.set(0, 0.58, 0);
  head.castShadow = true;
  group.add(head);

  // Pastel helmet hood
  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.438, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    bodyMat
  );
  hood.position.set(0, 0.66, -0.03);
  hood.castShadow = true;
  group.add(hood);

  // Cat-ear antennas
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 16), bodyMat);
  earL.position.set(-0.26, 1.0, -0.02);
  earL.rotation.z = 0.25;
  group.add(earL);

  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 16), bodyMat);
  earR.position.set(0.26, 1.0, -0.02);
  earR.rotation.z = -0.25;
  group.add(earR);

  // Glossy eyes + catchlights
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.14, 0.14].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 14), eyeMat);
    eye.position.set(x, 0.56, 0.37);
    group.add(eye);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), whiteMat);
    shine.position.set(x + 0.02, 0.585, 0.42);
    group.add(shine);
  });

  // Rosy cheeks
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.6 });
  [-0.24, 0.24].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), cheekMat);
    cheek.position.set(x, 0.48, 0.33);
    group.add(cheek);
  });

  // Little clay arms
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), bodyMat);
  armL.position.set(-0.36, 0.08, 0.14);
  armL.rotation.set(0.4, 0, 0.3);
  group.add(armL);

  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), bodyMat);
  armR.position.set(0.36, 0.08, 0.14);
  armR.rotation.set(0.4, 0, -0.3);
  group.add(armR);

  return group;
}

function createAntigravityBoss(): { boss: THREE.Group; wand: THREE.Group } {
  const boss = new THREE.Group();

  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.74, 0.22, 28),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 })
  );
  podium.position.set(0, -0.52, 0);
  podium.receiveShadow = true;
  podium.castShadow = true;
  boss.add(podium);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 0.32, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e96fc, roughness: 0.4 })
  );
  body.position.set(0, 0.04, 0);
  body.castShadow = true;
  boss.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xffe4c9, roughness: 0.42 })
  );
  head.position.set(0, 0.64, 0);
  head.castShadow = true;
  boss.add(head);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.475, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x0066d6, roughness: 0.38 })
  );
  cap.position.set(0, 0.76, -0.02);
  cap.castShadow = true;
  boss.add(cap);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.07, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x1e96fc, roughness: 0.35 })
  );
  visor.position.set(0, 0.75, 0.36);
  visor.rotation.x = 0.18;
  boss.add(visor);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.6 });
  [-0.15, 0.15].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), eyeMat);
    eye.position.set(x, 0.62, 0.4);
    boss.add(eye);
  });
  [-0.25, 0.25].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), cheekMat);
    cheek.position.set(x, 0.53, 0.36);
    boss.add(cheek);
  });

  // Glowing Antigravity Star-Wand
  const wand = new THREE.Group();
  wand.position.set(0.42, 0.16, 0.16);
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.85, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  stick.position.set(0, 0.35, 0);
  wand.add(stick);

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 0.6 })
  );
  star.position.set(0, 0.82, 0);
  wand.add(star);
  boss.add(wand);

  boss.position.set(1.35, 0.52, -1.35);
  boss.rotation.y = -0.55;
  return { boss, wand };
}

export const LiveCute3DStage: React.FC<Props> = ({
  theme,
  warehouseCount,
  streakDay,
  streakTarget,
  activeStatusText,
  isWorking = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [booping, setBooping] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [yawOffset, setYawOffset] = useState(0);

  const boopRef = useRef(false);
  const celebRef = useRef(false);
  const yawRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number; baseYaw: number }>({
    active: false,
    startX: 0,
    baseYaw: 0,
  });

  useEffect(() => {
    boopRef.current = booping;
  }, [booping]);

  useEffect(() => {
    celebRef.current = celebrating;
  }, [celebrating]);

  useEffect(() => {
    yawRef.current = yawOffset;
  }, [yawOffset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const palette = THEME_3D_PALETTES[theme];
    const scene = new THREE.Scene();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(8.6, 7.8, 9.0);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm studio lights
    scene.add(new THREE.AmbientLight(palette.ambient, 0.95));
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0xfde68a, 0.6));

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dirLight.position.set(6, 12, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const fillLight = new THREE.PointLight(0x93c5fd, 0.5);
    fillLight.position.set(-5, 4, 4);
    scene.add(fillLight);

    // Root turntable group
    const root = new THREE.Group();
    root.position.set(0, -0.35, 0);
    scene.add(root);

    // Isometric pastel studio base
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.55, 5.5),
      new THREE.MeshStandardMaterial({ color: palette.slab, roughness: 0.62 })
    );
    slab.position.set(0, -0.32, 0);
    slab.receiveShadow = true;
    slab.castShadow = true;
    root.add(slab);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(5.22, 0.08, 5.22),
      new THREE.MeshStandardMaterial({ color: palette.floor, roughness: 0.55 })
    );
    floor.position.set(0, -0.02, 0);
    floor.receiveShadow = true;
    root.add(floor);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(3.85, 0.03, 3.25),
      new THREE.MeshStandardMaterial({ color: palette.rug, roughness: 0.8 })
    );
    rug.position.set(0, 0.03, 0.3);
    rug.receiveShadow = true;
    root.add(rug);

    // Warehouse crates (KHO CONTENT)
    const crateGroup = new THREE.Group();
    crateGroup.position.set(-0.75, 0.35, -1.65);
    const c1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.68, 0.82),
      new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.55 })
    );
    c1.castShadow = true;
    crateGroup.add(c1);
    const c2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.52, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.5 })
    );
    c2.position.set(0.78, -0.08, 0.1);
    c2.castShadow = true;
    crateGroup.add(c2);
    const c3 = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.48, 0.64),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.5 })
    );
    c3.position.set(-0.1, 0.58, 0);
    c3.castShadow = true;
    crateGroup.add(c3);
    root.add(crateGroup);

    // Cute potted plant
    const plant = new THREE.Group();
    plant.position.set(-2.1, 0.2, 1.85);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.65 })
    );
    pot.position.y = 0.05;
    pot.castShadow = true;
    plant.add(pot);
    const leaf1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 })
    );
    leaf1.position.y = 0.46;
    leaf1.castShadow = true;
    plant.add(leaf1);
    const leaf2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.55 })
    );
    leaf2.position.set(0.18, 0.62, 0.08);
    plant.add(leaf2);
    root.add(plant);

    // 5 Cute 3D Chibi AI Agents
    const bots = AGENTS_META.map((a) => {
      const bot = createChibiBot(a.color);
      bot.position.set(a.pos[0], a.pos[1], a.pos[2]);
      bot.rotation.y = 0.35;
      root.add(bot);
      return { mesh: bot, baseY: a.pos[1], id: a.id };
    });

    // Antigravity Chief Boss
    const { boss, wand } = createAntigravityBoss();
    root.add(boss);

    // Celebratory floating 3D stars
    const starsGroup = new THREE.Group();
    const starColors = [0x1e96fc, 0xff8fab, 0xffd166, 0x5eead4, 0xc084fc];
    const stars: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshStandardMaterial({
          color: starColors[i % starColors.length],
          emissive: starColors[i % starColors.length],
          emissiveIntensity: 0.45,
        })
      );
      starsGroup.add(st);
      stars.push(st);
    }
    root.add(starsGroup);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      root.rotation.y += (yawRef.current - root.rotation.y) * 0.1;

      bots.forEach((b, idx) => {
        const phase = idx * 1.15;
        if (celebRef.current) {
          b.mesh.position.y = b.baseY + Math.abs(Math.sin(t * 7 + phase)) * 0.55;
          b.mesh.rotation.y = 0.35 + Math.sin(t * 5 + phase) * 0.35;
        } else {
          const speed = isWorking ? 6.5 : 3.6;
          b.mesh.position.y = b.baseY + Math.abs(Math.sin(t * speed + phase)) * 0.14;
          b.mesh.rotation.z = Math.sin(t * 2.2 + phase) * 0.05;
        }
      });

      boss.position.y =
        0.52 + (celebRef.current ? Math.abs(Math.sin(t * 6)) * 0.32 : Math.sin(t * 2.6) * 0.06);
      wand.rotation.x = boopRef.current
        ? -0.95 + Math.sin(t * 22) * 0.65
        : -0.2 + Math.sin(t * 3.2) * 0.12;

      starsGroup.visible = celebRef.current || boopRef.current;
      stars.forEach((st, i) => {
        const angle = (i / stars.length) * Math.PI * 2 + t * 1.6;
        const r = 2.1 + Math.sin(t * 2.5 + i) * 0.25;
        st.position.set(Math.cos(angle) * r, 1.45 + ((t * 1.1 + i * 0.35) % 1.6), Math.sin(angle) * r);
        st.rotation.set(t * 2.4, t * 3.1, 0);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [theme, isWorking]);

  function triggerBoop() {
    setBooping(true);
    window.setTimeout(() => setBooping(false), 1800);
  }

  function triggerCelebrate() {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2600);
  }

  const palette = THEME_3D_PALETTES[theme];
  const bossSpeech = booping
    ? 'Ơ kìa ngủ gật hả? BOOP nhẹ tỉnh ngay! ✨'
    : celebrating
    ? 'Giỏi lắm mấy đứa! Đóng gói lên FB + LinkedIn nào! 🎉'
    : activeStatusText || 'Antigravity đang điều phối 5 bé AI làm content 2D mỗi ngày!';

  return (
    <div
      className="relative overflow-hidden rounded-3xl border-2 border-slate-900/20 shadow-2xl"
      style={{ background: palette.bgGradient }}
    >
      {/* Top Floating Antigravity HUD Bar */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
        <div
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-black shadow-sm ${palette.cardClass}`}
        >
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#1E96FC]" />
          ANTIGRAVITY × VELOCE 3D STUDIO
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <span className="rounded-full border-2 border-slate-900 bg-[#1E96FC] px-3 py-1 text-xs font-black text-white shadow-sm">
            NGÀY {String(streakDay).padStart(2, '0')}/{streakTarget}
          </span>
          <span className="rounded-full border-2 border-slate-900 bg-amber-200 px-3 py-1 text-xs font-black text-slate-900 shadow-sm">
            📦 KHO: {warehouseCount} TẬP
          </span>
        </div>
      </div>

      {/* Interactive 3D Canvas Container */}
      <div className="relative grid items-center gap-4 px-4 pb-4 pt-2 lg:grid-cols-12">
        {/* Left: Live 3D Isometric WebGL Stage */}
        <div className="relative lg:col-span-7">
          <div
            ref={mountRef}
            onPointerDown={(e) => {
              dragRef.current = { active: true, startX: e.clientX, baseYaw: yawRef.current };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.startX;
              setYawOffset(dragRef.current.baseYaw + dx * 0.008);
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            onPointerLeave={() => {
              dragRef.current.active = false;
            }}
            className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[420px]"
            title="Kéo chuột trái/phải để xoay phòng 3D!"
          />

          {/* Cute BOOP! Burst Overlay */}
          {booping && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 animate-bounce rounded-3xl border-4 border-slate-900 bg-yellow-300 px-6 py-2 text-3xl font-black text-slate-900 shadow-xl">
              BOOP! ✨
            </div>
          )}

          {/* Interactive 3D Toy Controls */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={triggerBoop}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-yellow-300 px-3.5 py-1.5 text-xs font-black text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-yellow-200"
            >
              <Wand2 className="h-3.5 w-3.5" /> BOOP! Gọi dậy
            </button>
            <button
              onClick={triggerCelebrate}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-pink-300 px-3.5 py-1.5 text-xs font-black text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-pink-200"
            >
              <PartyPopper className="h-3.5 w-3.5" /> Ăn mừng 3D
            </button>
            <button
              onClick={() => setYawOffset(0)}
              className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 ${palette.cardClass}`}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Góc chuẩn (kéo để xoay)
            </button>
          </div>
        </div>

        {/* Right: Antigravity Chief Speech Bubble + Live 5-Agent Kawaii HUD */}
        <div className="space-y-3 lg:col-span-5">
          <div className={`rounded-3xl border-2 p-4 shadow-md ${palette.cardClass}`}>
            <div className="flex items-center gap-2 text-xs font-black text-[#0066D6]">
              <Sparkles className="h-4 w-4 text-[#1E96FC]" />
              👑 SẾP ANTIGRAVITY (TÁC NHÂN CHÍNH)
            </div>
            <p className="mt-1.5 text-sm font-extrabold leading-snug">{bossSpeech}</p>
          </div>

          <div className={`rounded-3xl border-2 p-4 shadow-md ${palette.cardClass}`}>
            <div className="mb-2.5 flex items-center justify-between text-xs font-black opacity-80">
              <span>BẢNG TIẾN ĐỘ 5 BÉ AI TRỰC TIẾP</span>
              <span className="text-emerald-600">● LIVE 3D</span>
            </div>
            <div className="space-y-2">
              {AGENTS_META.map((a, idx) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-black/5 px-3 py-2 text-xs dark:bg-white/5"
                >
                  <div className="flex items-center gap-2 font-extrabold">
                    <span
                      className="h-3.5 w-3.5 rounded-full border-2 border-slate-900"
                      style={{ backgroundColor: a.hex }}
                    />
                    <span>{a.name}</span>
                  </div>
                  <span className="flex-1 truncate text-right opacity-80">{a.task}</span>
                  <span className="font-black text-[#0066D6]">{idx < 2 ? '✓' : `${idx}/5`}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
