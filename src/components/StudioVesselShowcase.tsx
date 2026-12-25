import { useCallback, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface StudioVesselShowcaseProps {
  src: string;
  alt: string;
  name: string;
  categoryLabel: string;
  size: string;
  phRange?: string;
  theme?: 'dark' | 'light';
  /** Optional alternate photo (e.g. macro editorial view) */
  altViewSrc?: string;
  altViewLabel?: string;
  primaryViewLabel?: string;
  className?: string;
}

export function StudioVesselShowcase({
  src,
  alt,
  name,
  categoryLabel,
  size,
  phRange = 'pH 7.4–7.8',
  theme = 'dark',
  altViewSrc,
  altViewLabel = 'Macro',
  primaryViewLabel = 'Studio',
  className = '',
}: StudioVesselShowcaseProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const [zoomed, setZoomed] = useState(false);
  const [useAltView, setUseAltView] = useState(false);

  const activeSrc = useAltView && altViewSrc ? altViewSrc : src;

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      if (imgWrapRef.current) {
        if (zoomed) {
          const panX = (0.5 - nx) * 26;
          const panY = (0.5 - ny) * 22;
          imgWrapRef.current.style.transform = `scale(1.38) translate3d(${panX}%, ${panY}%, 0)`;
        } else {
          const ry = (nx - 0.5) * 7;
          const rx = (0.5 - ny) * 5;
          imgWrapRef.current.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
        }
      }

      if (sheenRef.current) {
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.background = `radial-gradient(420px circle at ${nx * 100}% ${ny * 100}%, rgba(252, 211, 77, 0.14), rgba(182, 159, 220, 0.08) 42%, transparent 72%)`;
      }
    },
    [zoomed],
  );

  const handlePointerLeave = useCallback(() => {
    if (imgWrapRef.current) {
      imgWrapRef.current.style.transform = zoomed
        ? 'scale(1.38) translate3d(0%, 0%, 0)'
        : 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  }, [zoomed]);

  const toggleZoom = () => {
    const next = !zoomed;
    setZoomed(next);
    if (imgWrapRef.current) {
      imgWrapRef.current.style.transform = next
        ? 'scale(1.38) translate3d(0%, 0%, 0)'
        : 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={toggleZoom}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleZoom();
        }
      }}
      aria-label={zoomed ? `Zoom out ${name}` : `Zoom in to inspect ${name}`}
      className={`group relative overflow-hidden select-none cursor-zoom-in ${
        zoomed ? 'cursor-zoom-out' : ''
      } ${theme === 'dark' ? 'bg-plum-night' : 'bg-whisper'} ${className}`}
      data-testid="vanya-studio-showcase"
    >
      <div
        ref={imgWrapRef}
        className="h-full w-full will-change-transform transition-transform duration-500 ease-out"
      >
        <SafeImage
          key={activeSrc}
          src={activeSrc}
          alt={alt}
          loading="eager"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Subtle glass caustic sheen following pointer */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      {/* Measured contrast scrims */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          theme === 'dark'
            ? 'bg-gradient-to-t from-plum-night/88 via-plum-night/10 to-plum-night/30'
            : 'bg-gradient-to-t from-plum-night/68 via-transparent to-transparent'
        }`}
      />

      {/* Top unobtrusive metadata */}
      <div className="pointer-events-none absolute top-4 left-5 text-xs tracking-wide text-white/90">
        {categoryLabel} · {phRange}
      </div>

      {/* Bottom caption + sleek compact view/zoom controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
        <div className="pointer-events-none">
          <p className="font-display text-xl leading-tight tracking-tight">{name}</p>
          <p className="mt-0.5 text-xs text-white/80">
            {size} · Violet Apothecary Glass
          </p>
        </div>

        <div
          className="flex shrink-0 items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {altViewSrc && (
            <div className="flex items-center rounded-md border border-white/25 bg-plum-night/80 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setUseAltView(false);
                  setZoomed(false);
                }}
                className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  !useAltView
                    ? 'bg-white text-plum-deep'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {primaryViewLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUseAltView(true);
                  setZoomed(false);
                }}
                className={`cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  useAltView
                    ? 'bg-white text-plum-deep'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {altViewLabel}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={toggleZoom}
            aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-plum-night/80 text-white transition-colors hover:border-white hover:bg-plum-night"
          >
            {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
          </button>

          {zoomed && (
            <button
              type="button"
              onClick={() => {
                setZoomed(false);
                if (imgWrapRef.current) {
                  imgWrapRef.current.style.transform =
                    'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)';
                }
              }}
              aria-label="Reset view"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-plum-night/80 text-white transition-colors hover:border-white hover:bg-plum-night"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
