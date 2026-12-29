import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Droplets, Pause, Play, Wind } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO } from '../shared/catalog';
import type { AppRoute, CategorySlug } from '../shared/types';

interface CinematicHeroProps {
  onNavigate: (route: AppRoute) => void;
}

interface HeroChapter {
  id: 'mist' | 'elixir' | 'steam';
  index: string;
  label: string;
  shortLabel: string;
  kicker: string;
  headline: string;
  description: string;
  image: string;
  alt: string;
  category: CategorySlug;
  ctaText: string;
  triggerLabel: string;
  /** Nozzle / emitter origin expressed in normalized viewport coords [0..1] */
  emitter: { x: number; y: number };
}

const CHAPTER_DURATION_MS = 7800;

const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'mist',
    index: '01',
    label: 'Mist & Scalp',
    shortLabel: 'Mist',
    kicker: `Physiological Alkaline Care · ${COMPANY_INFO.phRange}`,
    headline: 'Botanical mist calibrated for living harmony',
    description:
      'Twelve curated formulations buffered to pH 7.4–7.8 to dissolve hard tap water minerals, protect the lipid barrier, and leave hair weightlessly luminous.',
    image: BRAND_ASSETS.heroSprayFilm,
    alt: 'Deep violet apothecary glass atomizer releasing a backlit plume of golden and lavender botanical mist',
    category: 'hair-care',
    ctaText: 'Explore Collection',
    triggerLabel: 'Trigger Mist',
    emitter: { x: 0.8035, y: 0.2415 },
  },
  {
    id: 'elixir',
    index: '02',
    label: 'Face Elixir',
    shortLabel: 'Elixir',
    kicker: 'Cold-Pressed Botanical Nectar · Face Care',
    headline: 'Pure golden droplets suspended in stillness',
    description:
      'Holy grass, sea kelp, and rice bran oil sealed in UV-shielding violet glass to calm reactivity and restore satin skin equilibrium overnight.',
    image: BRAND_ASSETS.heroElixirFilm,
    alt: 'Violet glass serum dropper releasing a luminous golden botanical oil droplet into rippling dark water',
    category: 'face-care',
    ctaText: 'Shop Face Care',
    triggerLabel: 'Drop Ripple',
    emitter: { x: 0.646, y: 0.728 },
  },
  {
    id: 'steam',
    index: '03',
    label: 'Bath Ritual',
    shortLabel: 'Bath',
    kicker: 'Aromatherapeutic Minerals · Body & Wellness',
    headline: 'Evening bathing elevated into serene ritual',
    description:
      'Mineral-rich soaking salts and botanical cleansers enveloped in lavender aromatics to release daily tension and soften skin naturally.',
    image: BRAND_ASSETS.heroSaltFilm,
    alt: 'Faceted deep violet apothecary jar resting on wet basalt surrounded by curling lavender steam and golden droplets',
    category: 'body-wellness',
    ctaText: 'Shop Body & Wellness',
    triggerLabel: 'Release Steam',
    emitter: { x: 0.779, y: 0.458 },
  },
];

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: 'vapor' | 'droplet' | 'spark';
  gold: boolean;
}

interface RippleRing {
  x: number;
  y: number;
  rx: number;
  ry: number;
  life: number;
  maxLife: number;
}

function createMistSprite(gold: boolean): HTMLCanvasElement {
  const size = 128;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;
  const half = size / 2;
  const grad = octx.createRadialGradient(half, half, 0, half, half, half);
  if (gold) {
    grad.addColorStop(0, 'rgba(252, 224, 155, 1)');
    grad.addColorStop(0.5, 'rgba(195, 160, 230, 0.52)');
    grad.addColorStop(1, 'rgba(195, 160, 230, 0)');
  } else {
    grad.addColorStop(0, 'rgba(234, 224, 248, 1)');
    grad.addColorStop(0.55, 'rgba(155, 120, 210, 0.45)');
    grad.addColorStop(1, 'rgba(155, 120, 210, 0)');
  }
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  return off;
}

export function CinematicHero({ onNavigate }: CinematicHeroProps) {
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const chapterRef = useRef<HeroChapter>(HERO_CHAPTERS[0]);
  const burstRef = useRef<() => void>(() => {});
  const pointerRef = useRef({ x: 0.72, y: 0.45, active: false });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeChapter = HERO_CHAPTERS[activeIndex];
  chapterRef.current = activeChapter;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Auto-advance film chapters updating the progress bar directly via DOM ref (zero 60Hz setState)
  useEffect(() => {
    HERO_CHAPTERS.forEach((_, idx) => {
      const bar = progressBarRefs.current[idx];
      if (!bar) return;
      if (reducedMotion) {
        bar.style.transform = idx === activeIndex ? 'scaleX(1)' : idx < activeIndex ? 'scaleX(1)' : 'scaleX(0)';
      } else {
        bar.style.transform = idx < activeIndex ? 'scaleX(1)' : 'scaleX(0)';
      }
    });

    if (!isPlaying || reducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const pct = Math.min(1, (now - startTime) / CHAPTER_DURATION_MS);
      const activeBar = progressBarRefs.current[activeIndex];
      if (activeBar) {
        activeBar.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      if (pct >= 1) {
        setActiveIndex((prev) => (prev + 1) % HERO_CHAPTERS.length);
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, isPlaying, reducedMotion]);

  // High-speed sprite-accelerated botanical mist / water ripple / steam canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const goldMist = createMistSprite(true);
    const lilacMist = createMistSprite(false);

    let rafId = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = canvas.offsetWidth || window.innerWidth;
      h = canvas.offsetHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: MistParticle[] = [];
    const ripples: RippleRing[] = [];
    let lastAutoSpray = performance.now() - 1800;
    let lastTime = performance.now();

    for (let i = 0; i < 34; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 14,
        vy: -10 - Math.random() * 18,
        r: 1.1 + Math.random() * 2.3,
        life: Math.random() * 5,
        maxLife: 5 + Math.random() * 5,
        kind: 'spark',
        gold: i % 2 === 0,
      });
    }

    const IMG_ASPECT = 1376 / 768;
    const BG_SCALE = reducedMotion ? 1 : 1.04;

    const getEmitterPos = (emitter: { x: number; y: number }) => {
      const viewAspect = w / Math.max(1, h);
      const renderW = viewAspect > IMG_ASPECT ? w : h * IMG_ASPECT;
      const renderH = viewAspect > IMG_ASPECT ? w / IMG_ASPECT : h;
      const scaledW = renderW * BG_SCALE;
      const scaledH = renderH * BG_SCALE;
      const offsetX = (w - scaledW) / 2;
      const offsetY = (h - scaledH) / 2;
      return {
        x: offsetX + emitter.x * scaledW,
        y: offsetY + emitter.y * scaledH,
      };
    };

    const spawnSprayBurst = (originX: number, originY: number, intensity = 1) => {
      const vaporCount = Math.round(22 * intensity);
      const dropCount = Math.round(34 * intensity);

      for (let i = 0; i < vaporCount; i++) {
        const angle = Math.PI + (Math.random() - 0.5) * 0.46 + 0.08;
        const speed = (145 + Math.random() * 255) * (0.7 + intensity * 0.3);
        particles.push({
          x: originX + (Math.random() - 0.5) * 4,
          y: originY + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 22,
          r: 12 + Math.random() * 26,
          life: 0,
          maxLife: 1.2 + Math.random() * 1.3,
          kind: 'vapor',
          gold: i % 3 === 0,
        });
      }

      for (let i = 0; i < dropCount; i++) {
        const angle = Math.PI + (Math.random() - 0.5) * 0.56 + 0.06;
        const speed = 160 + Math.random() * 340;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.0 + Math.random() * 2.0,
          life: 0,
          maxLife: 1.1 + Math.random() * 1.4,
          kind: 'droplet',
          gold: Math.random() > 0.38,
        });
      }
    };

    const spawnElixirRipple = (originX: number, originY: number) => {
      ripples.push({ x: originX, y: originY, rx: 8, ry: 2.5, life: 0, maxLife: 2.0 });
      ripples.push({ x: originX, y: originY, rx: 4, ry: 1.5, life: -0.28, maxLife: 2.0 });

      for (let i = 0; i < 16; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 28 + Math.random() * 88;
        particles.push({
          x: originX + (Math.random() - 0.5) * 10,
          y: originY - 3,
          vx: Math.cos(angle) * speed * 0.85,
          vy: Math.sin(angle) * speed * 0.65 - 24,
          r: 1.0 + Math.random() * 2.0,
          life: 0,
          maxLife: 1.3 + Math.random() * 1.1,
          kind: 'droplet',
          gold: true,
        });
      }
    };

    const spawnSteamPlume = (originX: number, originY: number, count = 16) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: originX + (Math.random() - 0.5) * 90,
          y: originY + (Math.random() - 0.5) * 16,
          vx: -12 + (Math.random() - 0.5) * 34,
          vy: -44 - Math.random() * 62,
          r: 18 + Math.random() * 38,
          life: 0,
          maxLife: 2.6 + Math.random() * 2.0,
          kind: 'vapor',
          gold: i % 4 === 0,
        });
      }
    };

    burstRef.current = () => {
      const ch = chapterRef.current;
      const { x: ox, y: oy } = getEmitterPos(ch.emitter);
      if (ch.id === 'mist') {
        spawnSprayBurst(ox, oy, 1.3);
      } else if (ch.id === 'elixir') {
        spawnElixirRipple(ox, oy);
      } else {
        spawnSteamPlume(ox, oy, 22);
      }
    };

    const initTimer = window.setTimeout(() => {
      if (chapterRef.current.id === 'mist') {
        const { x: ox, y: oy } = getEmitterPos(chapterRef.current.emitter);
        spawnSprayBurst(ox, oy, 1.15);
      }
    }, 240);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const ch = chapterRef.current;
      const { x: ox, y: oy } = getEmitterPos(ch.emitter);

      if (ch.id === 'mist' && now - lastAutoSpray > 2600) {
        spawnSprayBurst(ox, oy, 0.95);
        lastAutoSpray = now;
      } else if (ch.id === 'elixir' && now - lastAutoSpray > 2200) {
        spawnElixirRipple(ox, oy);
        lastAutoSpray = now;
      } else if (ch.id === 'steam' && now - lastAutoSpray > 700) {
        spawnSteamPlume(ox, oy, 3);
        lastAutoSpray = now;
      }

      ctx.clearRect(0, 0, w, h);

      // Expanding concentric ripple rings for elixir scene
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.life += dt;
        if (rp.life < 0) continue;
        const t = rp.life / rp.maxLife;
        if (t >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const rx = rp.rx + t * 145;
        const ry = rp.ry + t * 36;
        const alpha = (1 - t) * 0.62;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(252, 211, 77, ${alpha * 0.85})`;
        ctx.lineWidth = 1.6 * (1 - t * 0.6);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rx * 0.92, ry * 0.92, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(182, 159, 220, ${alpha * 0.55})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw pre-baked mist sprites, crisp droplets, and ambient motes
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;

        if (p.kind === 'spark') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          }
          if (p.x < -12) p.x = w + 12;
          if (p.x > w + 12) p.x = -12;
          const twinkle = 0.45 + 0.55 * Math.sin(p.life * 2.2);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(252, 211, 77, ${0.28 * twinkle})`
            : `rgba(213, 199, 233, ${0.24 * twinkle})`;
          ctx.fill();
          continue;
        }

        const t = p.life / p.maxLife;
        if (t >= 1) {
          particles.splice(i, 1);
          continue;
        }

        if (p.kind === 'vapor') {
          p.vx *= Math.pow(0.28, dt);
          p.vy = p.vy * Math.pow(0.42, dt) - 10 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (pointerRef.current.active) {
            const dx = p.x - pointerRef.current.x * w;
            const dy = p.y - pointerRef.current.y * h;
            const distSq = dx * dx + dy * dy;
            if (distSq < 18000 && distSq > 16) {
              const dist = Math.sqrt(distSq);
              const push = (1 - dist / 135) * 45 * dt;
              p.x += (dx / dist) * push;
              p.y += (dy / dist) * push;
            }
          }

          const radius = p.r * (1 + t * 1.9);
          const fadeIn = Math.min(1, t / 0.14);
          const fadeOut = Math.pow(1 - t, 1.45);
          ctx.globalAlpha = fadeIn * fadeOut * (p.gold ? 0.22 : 0.19);
          ctx.drawImage(
            p.gold ? goldMist : lilacMist,
            p.x - radius,
            p.y - radius,
            radius * 2,
            radius * 2,
          );
          ctx.globalAlpha = 1;
        } else {
          p.vx *= Math.pow(0.24, dt);
          p.vy = p.vy * Math.pow(0.42, dt) + 26 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const alpha = Math.pow(1 - t, 1.2) * 0.82;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(252, 216, 118, ${alpha})`
            : `rgba(235, 225, 250, ${alpha})`;
          ctx.fill();
        }
      }

      if (particles.length > 220) {
        particles.splice(34, particles.length - 220);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  // Update parallax and caustic spotlight directly on DOM refs (zero setState on mousemove)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      pointerRef.current = { x: nx, y: ny, active: true };

      if (bgLayerRef.current) {
        const tx = (nx - 0.5) * -14;
        const ty = (ny - 0.5) * -10;
        bgLayerRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.04)`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.opacity = '1';
        spotlightRef.current.style.background = `radial-gradient(520px circle at ${nx * 100}% ${ny * 100}%, rgba(182, 159, 220, 0.14), rgba(252, 211, 77, 0.05) 38%, transparent 72%)`;
      }
    },
    [reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    if (bgLayerRef.current && !reducedMotion) {
      bgLayerRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1.04)';
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  }, [reducedMotion]);

  const handleSelectChapter = (idx: number) => {
    setActiveIndex(idx);
    window.setTimeout(() => burstRef.current(), 120);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#120622] text-white"
      data-testid="vanya-cinematic-hero"
    >
      {/* Multi-frame running cinema background with Ken Burns drift + smooth crossfade */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          transform: reducedMotion ? undefined : 'translate3d(0px, 0px, 0) scale(1.04)',
          transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {HERO_CHAPTERS.map((chapter, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={chapter.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                key={`${chapter.id}-${isActive ? 'active' : 'idle'}`}
                src={chapter.image}
                alt={chapter.alt}
                referrerPolicy="no-referrer"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`h-full w-full object-cover object-[72%_center] md:object-center ${
                  isActive && !reducedMotion
                    ? idx % 2 === 0
                      ? 'hero-kb-a'
                      : 'hero-kb-b'
                    : ''
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Subtle pre-softened optical caustic light sweep (no expensive CSS blur filter) */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="hero-caustic pointer-events-none absolute -top-1/2 left-1/3 h-[200%] w-1/2"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(252, 211, 77, 0.09) 48%, rgba(182, 159, 220, 0.07) 62%, transparent 100%)',
          }}
        />
      )}

      {/* Interactive subtle glass light spotlight following cursor */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
      />

      {/* Measured contrast scrims keeping left typography razor-sharp while right photography shines */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120622]/95 via-[#120622]/75 via-44% to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120622] via-transparent to-[#120622]/55" />
      <div className="pointer-events-none absolute inset-0 bg-[#120622]/35 md:hidden" />

      {/* Real-time sprite-accelerated botanical mist, water ripple, and steam canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Clickable interaction zone on the right photography to trigger live spray bursts */}
      <button
        type="button"
        onClick={() => burstRef.current()}
        tabIndex={-1}
        aria-label={`${activeChapter.triggerLabel} on hero bottle`}
        className="absolute inset-y-24 right-0 z-10 hidden w-[48%] cursor-pointer bg-transparent focus-visible:outline-none lg:block"
      />

      {/* Main editorial copy zone (strictly left-aligned, zero bottle overlap) */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pt-28 pb-10 md:px-8 md:pt-32">
        <div className="pointer-events-auto max-w-xl">
          <p className="text-xs font-medium tracking-[0.18em] text-gold-soft uppercase">
            {activeChapter.kicker}
          </p>

          <h1
            key={activeChapter.id}
            className="mt-4 font-display text-[clamp(2.25rem,4.1vw,3.75rem)] font-medium leading-[1.08] tracking-tight text-white [text-wrap:balance] transition-opacity duration-500"
          >
            {activeChapter.headline}
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-lilac-soft/90 md:text-[1.08rem]">
            {activeChapter.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: activeChapter.category })}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-white px-7 py-3.5 text-sm font-semibold text-plum-deep transition-all hover:bg-lilac-soft active:scale-[0.98]"
            >
              <span>{activeChapter.ctaText}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => burstRef.current()}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:border-gold-soft/70 hover:bg-white/15 active:scale-[0.98]"
            >
              {activeChapter.id === 'elixir' ? (
                <Droplets className="h-4 w-4 text-gold-soft" />
              ) : (
                <Wind className="h-4 w-4 text-gold-soft" />
              )}
              <span>{activeChapter.triggerLabel}</span>
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-lilac-soft/75 sm:gap-x-5">
            <span>12 Canonical Formulations</span>
            <span aria-hidden="true">·</span>
            <span>100% Vegan & Cruelty-Free</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Free UK Delivery over £{COMPANY_INFO.freeShippingThreshold}</span>
          </div>
        </div>
      </div>

      {/* Bottom editorial film reel scrubber & scroll cue */}
      <div className="relative z-20 border-t border-white/12 bg-[#120622]/78">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-5 py-4 md:px-8">
          <div
            className="grid flex-1 grid-cols-3 gap-4 sm:gap-8"
            role="tablist"
            aria-label="Hero ritual scenes"
          >
            {HERO_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectChapter(idx)}
                  className="group cursor-pointer text-left focus-visible:outline-none"
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-sans text-[11px] tabular-nums transition-colors ${
                        isActive ? 'font-semibold text-gold-soft' : 'text-lilac-soft/50 group-hover:text-lilac-soft/80'
                      }`}
                    >
                      {chapter.index}
                    </span>
                    <span
                      className={`whitespace-nowrap text-xs transition-colors sm:text-sm ${
                        isActive ? 'font-medium text-white' : 'text-lilac-soft/65 group-hover:text-white'
                      }`}
                    >
                      <span className="sm:hidden">{chapter.shortLabel}</span>
                      <span className="hidden sm:inline">{chapter.label}</span>
                    </span>
                  </div>
                  <div className="mt-2 h-px w-full overflow-hidden bg-white/15">
                    <div
                      ref={(el) => {
                        progressBarRefs.current[idx] = el;
                      }}
                      className="h-full w-full origin-left bg-gradient-to-r from-gold-soft to-iris-light"
                      style={{ transform: idx < activeIndex ? 'scaleX(1)' : 'scaleX(0)' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              aria-label={isPlaying ? 'Pause hero film reel' : 'Play hero film reel'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-white hover:bg-white/10"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
            </button>

            <div className="hidden items-center gap-2 text-[11px] tracking-[0.16em] text-lilac-soft/70 uppercase sm:flex">
              <span>Scroll</span>
              <span aria-hidden="true" className="relative h-7 w-px overflow-hidden bg-white/20">
                <span className="hero-scroll-pulse absolute inset-0 bg-gold-soft" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
