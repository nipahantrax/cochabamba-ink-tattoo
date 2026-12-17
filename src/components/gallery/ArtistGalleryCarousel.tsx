/**
 * Interactive 3D Coverflow Gallery Carousel.
 *
 * Shared across every artist profile (Elvis Sossa, Manalii, Paul Cadena, Claudio, Iveth).
 * Features hardware-accelerated 3D perspective depth, touch swipe gestures, auto-play
 * with hover pause, inline muted MP4 reel playback, and synchronized filmstrip thumbnails.
 */
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, Pause, Play, Sparkles } from "lucide-react";
import type { TattooWork } from "@/data/elvis-sossa";
import { STUDIO_INFO } from "@/data/elvis-sossa";

interface ArtistGalleryCarouselProps {
  artistName: string;
  artistRole: string;
  works: TattooWork[];
  onSelectWork: (work: TattooWork) => void;
}

function getCircularOffset(index: number, activeIndex: number, total: number) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function ArtistGalleryCarousel({
  artistName,
  artistRole,
  works,
  onSelectWork,
}: ArtistGalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const touchStartX = useRef<number | null>(null);

  const total = works.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [artistName]);

  useEffect(() => {
    if (!isAutoPlay || isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isAutoPlay, isPaused, total]);

  if (total === 0) return null;

  const safeIndex = activeIndex % total;
  const activeWork = works[safeIndex]!;

  function prevSlide() {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function nextSlide() {
    setActiveIndex((prev) => (prev + 1) % total);
  }

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current !== null) {
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(dx) >= 40) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    }
    setIsPaused(false);
  }

  return (
    <div
      id="galeria-artista"
      className="mt-14 w-full min-w-0 overflow-x-clip border-t border-gold/20 pt-12 md:mt-20 md:pt-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-gold uppercase">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Galería Destacada · {artistRole}
          </div>
          <h3
            className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Galería de <span className="text-white">{artistName}</span>
          </h3>
          <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">
            Desliza o haz clic en cada pieza para explorar sus tatuajes reales en vista panorámica.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <span className="pill-nav-glass rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-widest text-gold tabular-nums">
            {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => setIsAutoPlay((v) => !v)}
            aria-label={isAutoPlay ? "Pausar carrusel automático" : "Reanudar carrusel automático"}
            title={isAutoPlay ? "Pausar rotación" : "Reanudar rotación"}
            className="pill-nav-glass flex h-10 w-10 items-center justify-center rounded-full text-foreground/85 transition-colors hover:border-gold/60 hover:text-gold"
          >
            {isAutoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Trabajo anterior"
            className="pill-nav-glass flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-all hover:scale-105 hover:border-primary/70 hover:bg-primary/20 hover:text-gold"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Siguiente trabajo"
            className="pill-nav-glass flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-all hover:scale-105 hover:border-primary/70 hover:bg-primary/20 hover:text-gold"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 3D Coverflow Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mt-8 h-[395px] w-full overflow-hidden rounded-[2rem] border border-gold/20 bg-gradient-to-b from-[#130a0b] via-[#090607] to-[#110809] sm:h-[470px] md:h-[520px]"
        style={{ perspective: "1300px" }}
      >
        {/* Ambient crimson + gold stage glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[260px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] sm:h-[300px] sm:w-[420px]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.54 0.24 25 / 38%) 0%, oklch(0.7665 0.1387 91.06 / 15%) 48%, transparent 74%)",
          }}
        />

        {/* Side Fade Vignettes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 w-12 bg-gradient-to-r from-[#090607] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-12 bg-gradient-to-l from-[#090607] to-transparent sm:w-24"
        />

        {/* 3D Cards */}
        <div className="relative flex h-full w-full items-center justify-center">
          {works.map((work, index) => {
            const offset = getCircularOffset(index, safeIndex, total);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = absOffset <= 2;

            // Smooth 3D coverflow geometry
            const translateXPercent = offset * 62;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.82 : 0.66;
            const rotateY = offset === 0 ? 0 : offset > 0 ? -24 : 24;
            const translateZ = isCenter ? 40 : absOffset === 1 ? -60 : -150;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.72 : absOffset === 2 ? 0.34 : 0;
            const zIndex = 20 - absOffset * 5;

            return (
              <button
                key={work.id}
                type="button"
                onClick={() => {
                  if (isCenter) onSelectWork(work);
                  else setActiveIndex(index);
                }}
                aria-label={isCenter ? `Ampliar ${work.title}` : `Ver ${work.title}`}
                style={{
                  transform: `translateX(${translateXPercent}%) translateZ(${translateZ}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  opacity,
                  zIndex,
                  pointerEvents: isVisible ? "auto" : "none",
                  transition:
                    "transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease, filter 500ms ease",
                  filter: isCenter ? "brightness(1.04)" : "brightness(0.68) saturate(0.85)",
                }}
                className={`group absolute flex h-[335px] w-[66vw] max-w-[235px] flex-col overflow-hidden rounded-3xl bg-[#0d0708] text-left focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:h-[400px] sm:w-[295px] sm:max-w-none md:h-[445px] md:w-[340px] ${
                  isCenter
                    ? "border-2 border-primary/85 ring-1 ring-gold/55 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_40px_oklch(0.55_0.24_25/35%)]"
                    : "border border-white/15 shadow-[0_18px_45px_rgba(0,0,0,0.85)] hover:brightness-95"
                }`}
              >
                <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-[#140a0b] via-[#090607] to-[#0f0809] p-1.5 sm:p-2">
                  {work.videoUrl ? (
                    <video
                      src={work.videoUrl}
                      poster={work.imageUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <img
                      src={work.imageUrl}
                      alt={`${work.title} — ${artistName} · ${STUDIO_INFO.name}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  )}

                  {isCenter && (
                    <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-gold/45 bg-black/70 text-gold backdrop-blur-md transition-transform duration-300 group-hover:scale-110 sm:top-3.5 sm:right-3.5 sm:h-9 sm:w-9">
                      <Expand className="h-4 w-4" />
                    </span>
                  )}
                </div>

                {/* Clean bottom footer strip so caption never covers artwork */}
                <div className="shrink-0 border-t border-white/10 bg-[#0d0708]/95 px-3.5 py-2.5 sm:px-4 sm:py-3">
                  <span className="inline-block rounded-full border border-gold/35 bg-black/60 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                    {work.style}
                  </span>
                  <p className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-white sm:text-sm">
                    {work.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Floating Left/Right Arrows on Stage */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Anterior en galería"
          className="pill-nav-glass absolute top-1/2 left-3 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold/35 text-foreground shadow-xl transition-all hover:scale-110 hover:border-primary hover:bg-primary/25 hover:text-gold sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Siguiente en galería"
          className="pill-nav-glass absolute top-1/2 right-3 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold/35 text-foreground shadow-xl transition-all hover:scale-110 hover:border-primary hover:bg-primary/25 hover:text-gold sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Filmstrip Thumbnails & Active Caption */}
      <div className="mt-5 flex w-full min-w-0 flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="no-scrollbar flex w-full min-w-0 max-w-full items-center gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-1">
          {works.map((work, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={work.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Seleccionar ${work.title}`}
                className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border transition-all duration-300 sm:h-14 sm:w-14 ${
                  active
                    ? "scale-105 border-primary ring-2 ring-gold/60 shadow-[0_0_16px_oklch(0.55_0.24_25/45%)]"
                    : "border-white/15 opacity-55 hover:opacity-90"
                }`}
              >
                <img
                  src={work.imageUrl}
                  alt={work.title}
                  loading="lazy"
                  className="h-full w-full bg-[#0c0708] object-contain p-0.5"
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelectWork(activeWork)}
          className="pill-nav-glass inline-flex shrink-0 items-center gap-2 rounded-full border-gold/40 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-gold uppercase transition-colors hover:border-primary hover:bg-primary/20 hover:text-foreground"
        >
          <Expand className="h-3.5 w-3.5" />
          Ampliar pieza actual
        </button>
      </div>
    </div>
  );
}
