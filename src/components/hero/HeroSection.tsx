/**
 * Hero Stage & Interactive Artist Carousel.
 *
 * Displays the active artist's normalized 720x1021 WebP cutout above a continuous
 * marquee of their own portfolio works, with subtle cursor parallax, horizontal touch
 * swipe support, and background preloading of all artist cutouts for 0ms transitions.
 */
import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";
import { Award, ChevronLeft, ChevronRight, Facebook, Instagram, MessageCircle, Music2 } from "lucide-react";
import {
  buildWhatsAppUrl,
  CAROUSEL_ARTISTS,
  STUDIO_INFO,
  STUDIO_WORKS,
} from "@/data/elvis-sossa";
import { Navbar } from "@/components/layout/Navbar";

export function HeroSection({
  activeArtistIndex = 0,
  onPrevArtist,
  onNextArtist,
  onSelectArtist,
}: {
  activeArtistIndex?: number;
  onPrevArtist?: () => void;
  onNextArtist?: () => void;
  onSelectArtist?: (idx: number) => void;
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const artist = CAROUSEL_ARTISTS[activeArtistIndex] ?? CAROUSEL_ARTISTS[0]!;
  const artistWorks = STUDIO_WORKS.filter((w) => artist.portfolioIds.includes(w.id));
  const marqueeWorks = [...artistWorks, ...artistWorks, ...artistWorks];

  // Preload all artist hero cutouts & avatars on mount so switching artists on mobile/tablet is instant
  useEffect(() => {
    for (const item of CAROUSEL_ARTISTS) {
      const heroImg = new Image();
      heroImg.src = item.heroImageUrl;
      const avatarImg = new Image();
      avatarImg.src = item.avatarUrl;
    }
  }, []);

  function handleTouchStart(e: TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 45) return;
    if (dx < 0) onNextArtist?.();
    else onPrevArtist?.();
  }

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 16, y: ny * 10 });
  }

  function handleMouseLeave() {
    setOffset({ x: 0, y: 0 });
  }

  const whatsappUrl = buildWhatsAppUrl(
    "Hola Cochabamba Ink, vi el portafolio de Elvis Sossa y quiero agendar un tatuaje.",
  );

  return (
    <section
      id="inicio"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="hero-crimson-stage relative flex min-h-[600px] flex-col justify-between overflow-hidden sm:min-h-[760px] md:min-h-[840px] lg:min-h-[100svh]"
    >
      {/* Ambient breathing crimson + gold aura behind central portrait */}
      <div
        aria-hidden="true"
        className="animate-aura pointer-events-none absolute top-[45%] left-1/2 h-[380px] w-[380px] rounded-full blur-[95px] sm:h-[480px] sm:w-[480px] md:h-[600px] md:w-[600px] md:blur-[115px]"
        style={{
          background:
            "radial-gradient(circle, oklch(0.55 0.24 25 / 58%) 0%, oklch(0.68 0.14 84 / 22%) 42%, transparent 72%)",
        }}
      />

      <Navbar />

      {/* Main Hero Visual Stage */}
      <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-end overflow-hidden pt-4 md:pt-6">
        {/* Top-Left Studio Prestige Badge (Desktop) & Convention Organizer Pill */}
        <div
          className="animate-hero-rise absolute top-6 left-4 z-30 flex flex-wrap items-center gap-2 sm:left-8 lg:left-10"
          style={{ animationDelay: "120ms" }}
        >
          <div className="hidden items-center gap-2.5 rounded-full border border-gold/30 bg-background/70 px-4 py-2 backdrop-blur-md lg:inline-flex">
            <Award className="h-4 w-4 text-gold" />
            <span className="text-[11px] font-semibold tracking-[0.18em] text-gold-bright uppercase">
              Cochabamba, Bolivia · Desde 2009
            </span>
          </div>
          {artist.isFounder && (
            <a
              href="#premios"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/65 bg-primary/20 px-3 py-1.5 text-[9px] font-bold tracking-[0.14em] text-gold-bright uppercase shadow-[0_0_18px_oklch(0.55_0.24_25/35%)] backdrop-blur-md transition-colors hover:bg-primary/35 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.16em]"
            >
              <Award className="h-3.5 w-3.5 shrink-0 text-primary sm:h-4 sm:w-4" />
              <span>Organizadores · Convención de Tatuajes Cochabamba</span>
            </a>
          )}
        </div>

        {/* Top-Right Experience & Conventions Stat */}
        <div
          className="animate-hero-rise absolute top-3 right-5 z-30 text-right sm:top-6 sm:right-10 md:top-8 md:right-14 lg:right-20"
          style={{ animationDelay: "140ms" }}
        >
          <p className="text-4xl leading-none font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl lg:text-7xl">
            {artist.experience}
          </p>
          <p className="mt-1 text-xs font-semibold tracking-wide text-foreground sm:mt-1.5 sm:text-sm md:text-base">
            {artist.experienceLabel ?? "Años"} · <span className="text-gold">{artist.focusStat}</span>
          </p>
        </div>

        {/* Continuous Moving Marquee Strip of Tattoo Projects */}
        <div
          aria-label="Trabajos destacados de Cochabamba Ink Tattoo Studio"
          className="pointer-events-auto absolute inset-x-0 top-[44%] z-10 -translate-y-1/2 overflow-hidden sm:top-[44%] md:top-[42%]"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10 bg-gradient-to-r from-background to-transparent sm:w-20 md:w-28" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-background to-transparent sm:w-20 md:w-28" />

          <div className="animate-tattoo-marquee gap-3 sm:gap-4 md:gap-5">
            {marqueeWorks.map((work, idx) => (
              <a
                key={`${work.id}-${idx}`}
                href="#portafolio"
                className="tattoo-flank-card group relative h-[230px] w-[180px] shrink-0 overflow-hidden rounded-2xl sm:h-[275px] sm:w-[220px] sm:rounded-3xl md:h-[305px] md:w-[245px] lg:h-[345px] lg:w-[275px]"
              >
                <img
                  src={work.imageUrl}
                  alt={`${work.title} — ${work.style}`}
                  className="h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-95"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/85 via-background/15 to-background/30" />
                <div className="pointer-events-none absolute inset-x-3 bottom-3">
                  <p className="text-[9px] font-semibold tracking-[0.16em] text-primary uppercase sm:text-[10px]">
                    {work.style}
                  </p>
                  <p className="truncate text-xs font-medium text-foreground/90 sm:text-sm">
                    {work.title}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Left / Right Hero Artist Carousel Arrows */}
        {onPrevArtist && onNextArtist && (
          <>
            <button
              type="button"
              onClick={onPrevArtist}
              aria-label="Artista anterior"
              className="pill-nav-glass absolute top-[54%] left-2.5 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-foreground shadow-xl transition-all hover:scale-110 hover:border-primary hover:text-primary sm:left-6 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onNextArtist}
              aria-label="Siguiente artista"
              className="cta-crimson absolute top-[54%] right-14 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full shadow-xl transition-all hover:scale-110 sm:right-20 sm:h-12 sm:w-12 md:right-24"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Central Imposing Foreground Portrait Cutout (raised so skull sits cleanly above subtitle) */}
        <div
          className="pointer-events-none relative z-20 mx-auto mt-auto mb-16 flex w-[92vw] max-w-[390px] justify-center pt-6 sm:mb-14 sm:w-[440px] sm:max-w-none sm:pt-4 md:mb-12 md:w-[540px] md:pt-0 lg:mb-14 lg:w-[590px]"
          style={{
            transform: `translate3d(${offset.x * -0.45}px, ${offset.y * -0.35}px, 0)`,
            transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <img
            key={artist.id}
            src={artist.heroImageUrl}
            alt={`${artist.name} — ${STUDIO_INFO.name}`}
            fetchPriority="high"
            decoding="async"
            className="animate-subject-float h-[410px] w-auto object-contain object-bottom sm:h-[530px] md:h-[68svh] lg:h-[74svh]"
            style={{
              maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/60 to-transparent sm:h-28" />
        </div>

        {/* Right Floating Vertical Social Glass Pill */}
        <aside
          aria-label="Redes y contacto rápido"
          className="social-rail-glass animate-hero-rise absolute top-[50%] right-2.5 z-40 flex -translate-y-1/2 flex-col items-center gap-3 rounded-full px-1.5 py-3.5 sm:right-5 sm:gap-4 sm:px-2 sm:py-4 md:top-[52%] md:right-7 md:gap-5 md:px-2.5 md:py-5 lg:right-9"
          style={{ animationDelay: "320ms" }}
        >
          <a
            href={STUDIO_INFO.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Elvis Sossa Tattoo Art en Facebook"
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/90 transition-all duration-200 hover:scale-110 hover:bg-primary/20 hover:text-gold sm:h-9 sm:w-9"
          >
            <Facebook className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribir por WhatsApp a Cochabamba Ink"
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/90 transition-all duration-200 hover:scale-110 hover:bg-primary/20 hover:text-gold sm:h-9 sm:w-9"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
          <a
            href={STUDIO_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Elvis Sossa en Instagram"
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/90 transition-all duration-200 hover:scale-110 hover:bg-primary/20 hover:text-gold sm:h-9 sm:w-9"
          >
            <Instagram className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
          <a
            href={STUDIO_INFO.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Elvis Sossa en TikTok"
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/90 transition-all duration-200 hover:scale-110 hover:bg-primary/20 hover:text-gold sm:h-9 sm:w-9"
          >
            <Music2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
        </aside>

        {/* Monumental Tattoo-Style Blackletter Wordmark */}
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-30 w-full px-3 pb-1 text-center select-none sm:bottom-6 md:bottom-2 md:pb-2">
          <p className="mb-1 text-[9px] font-bold tracking-[0.26em] text-gold-bright uppercase drop-shadow sm:text-xs sm:tracking-[0.34em]">
            {artist.heroEyebrow}
          </p>
          <h1
            key={artist.name}
            className="hero-wordmark animate-hero-rise text-[clamp(3.3rem,14.5vw,11.5rem)] leading-[0.86] font-normal tracking-[0.04em]"
            style={{ animationDelay: "80ms" }}
          >
            {artist.name}
          </h1>
          {onSelectArtist && (
            <div className="pointer-events-auto mt-2 flex items-center justify-center gap-1.5">
              {CAROUSEL_ARTISTS.map((a, i) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`Ver a ${a.name}`}
                  onClick={() => onSelectArtist(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeArtistIndex ? "w-6 bg-primary" : "w-2 bg-white/35 hover:bg-gold"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Seamless bottom fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-background via-background/85 to-transparent"
        />
      </div>
    </section>
  );
}
