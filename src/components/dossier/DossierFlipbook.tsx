import { useEffect, useRef, useState } from "react";
import type { PageFlip } from "page-flip";
import { ChevronLeft, ChevronRight, Crown, Volume2, VolumeX, X } from "lucide-react";
import {
  DOSSIER_CHAPTERS,
  DOSSIER_PAGES,
  ELVIS_AVATAR_URL,
  ELVIS_PERSONAL_LOGO_URL,
  STUDIO_INFO,
} from "@/data/elvis-sossa";

function playPaperFlipSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.18;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.Q.setValueAtTime(1.1, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.onended = () => {
      void ctx.close();
    };
  } catch {
    // Ignore audio errors
  }
}

export function DossierFlipbookModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(true);

  const totalPages = DOSSIER_PAGES.length + 1;

  useEffect(() => {
    if (!open || !containerRef.current) return;

    const el = containerRef.current;
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    let cancelled = false;
    let pfInstance: PageFlip | null = null;

    function onKeyDown(ev: KeyboardEvent) {
      if (ev.key === "Escape") onClose();
      if (ev.key === "ArrowRight") pfInstance?.flipNext();
      if (ev.key === "ArrowLeft") pfInstance?.flipPrev();
    }

    window.addEventListener("keydown", onKeyDown);

    void import("page-flip").then((mod) => {
      if (cancelled || !el) return;
      const PageFlipClass =
        mod.PageFlip ??
        (mod as unknown as { default?: { PageFlip?: typeof PageFlip } }).default?.PageFlip;
      if (!PageFlipClass) return;

      const pf = new PageFlipClass(el, {
        width: 420,
        height: 590,
        size: "stretch",
        minWidth: 220,
        maxWidth: 520,
        minHeight: 310,
        maxHeight: 740,
        showCover: false,
        startPage: 0,
        maxShadowOpacity: 0.85,
        mobileScrollSupport: false,
        usePortrait: isMobile,
        flippingTime: 900,
        drawShadow: true,
        autoSize: true,
      });

      const pageNodes = el.querySelectorAll<HTMLElement>(".magazine-leaf");
      pf.loadFromHTML(pageNodes);

      pf.on("flip", (e) => {
        const next = typeof e.data === "number" ? e.data : 0;
        setPageIndex(next);
        if (soundOn) playPaperFlipSound();
      });

      pfInstance = pf;
      flipRef.current = pf;
    });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
      pfInstance?.destroy();
      flipRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const currentPage =
    pageIndex < DOSSIER_PAGES.length
      ? DOSSIER_PAGES[pageIndex]!
      : { chapter: "Contraportada" as const, title: "Cochabamba Ink Tattoo Studio" };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Revista Digital Oficial — Elvis Sossa"
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[radial-gradient(circle_at_center,#2a2626_0%,#0e0b0b_55%,#040303_100%)] p-3 backdrop-blur-md sm:p-6"
    >
      {/* Minimal Floating Top Controls (no web modal box) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[1200px] items-center justify-between gap-3"
      >
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1">
          {DOSSIER_CHAPTERS.map((chap) => {
            const active = currentPage.chapter === chap.id;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => flipRef.current?.flip(chap.startIndex)}
                className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.14em] uppercase transition-all ${
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_0_14px_oklch(0.585_0.235_25/60%)]"
                    : "bg-black/45 text-white/75 hover:text-gold"
                }`}
              >
                {chap.label}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[11px] font-bold tracking-[0.16em] text-gold uppercase sm:inline">
            {pageIndex + 1} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            aria-label={soundOn ? "Silenciar sonido" : "Activar sonido"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white/85 transition-colors hover:text-gold"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar revista"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white/85 transition-colors hover:bg-primary hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Floating Open 3D Magazine (no outer card frame) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[1160px] flex-1 items-center justify-center overflow-hidden px-2 sm:px-12"
      >
        <button
          type="button"
          disabled={pageIndex === 0}
          onClick={() => flipRef.current?.flipPrev()}
          aria-label="Hoja anterior"
          className="absolute left-0 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white shadow-xl backdrop-blur-sm transition-all hover:scale-110 hover:bg-primary disabled:opacity-20 sm:h-12 sm:w-12"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Fanned Magazine Stack Shadow */}
        <div className="relative flex h-[76vh] w-full max-w-[960px] items-center justify-center overflow-hidden">
          {/* Fanned paper-thickness layers on left & right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-3 bottom-3 hidden rounded-sm border-x-[4px] border-[#b7b0a6]/35 shadow-[0_36px_80px_rgba(0,0,0,0.85)] md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-2 bottom-2 hidden rounded-sm border-x-[4px] border-[#d8d1c7]/45 md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-1 bottom-1 hidden rounded-sm border-x-[3px] border-[#f2ede4]/60 md:block"
          />

          <div
            ref={containerRef}
            className="mx-auto flex h-full w-full items-center justify-center drop-shadow-[0_28px_55px_rgba(0,0,0,0.85)]"
          >
            {DOSSIER_PAGES.map((page, idx) => {
              if (page.isCover) {
                return (
                  <div
                    key={page.id}
                    data-density="soft"
                    className="magazine-leaf relative h-full w-full overflow-hidden bg-[#0a0607] text-foreground"
                  >
                    <div className="relative flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_50%_38%,oklch(0.42_0.19_25/52%)_0%,#090606_72%)] p-6 sm:p-8">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/65 via-black/15 to-transparent"
                      />
                      <div className="relative z-10 border-b border-gold/40 pb-3 text-center">
                        <div className="flex items-center justify-between text-[9px] font-bold tracking-[0.24em] text-gold uppercase">
                          <span>Edición Especial</span>
                          <span>N.º 01 · 2004–2024</span>
                        </div>
                        <p
                          className="mt-2 text-lg font-extrabold tracking-[0.12em] text-white uppercase sm:text-xl md:text-2xl"
                          style={{ fontFamily: "var(--font-heading)" }}
                        >
                          COCHABAMBA <span className="text-primary">INK</span>
                        </p>
                      </div>

                      <div className="relative z-10 my-auto flex flex-col items-center text-center">
                        <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-primary bg-black ring-2 ring-gold/50 shadow-[0_0_40px_oklch(0.585_0.235_25/55%)] sm:h-44 sm:w-44">
                          <img
                            src={ELVIS_AVATAR_URL}
                            alt="Elvis Sossa"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/60 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-gold uppercase">
                          <Crown className="h-3 w-3" />
                          Master Tattoo Artist
                        </p>
                        <h3
                          className="hero-wordmark mt-2 text-5xl sm:text-6xl"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          Elvis Sossa
                        </h3>
                        <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-foreground/80">
                          Currículum · Premios Internacionales · Jurado · Convenciones Organizadas &
                          44+ Exposiciones
                        </p>
                      </div>

                      <div className="relative z-10 flex items-end justify-between border-t border-primary/40 pt-3">
                        <div className="text-left">
                          <p className="text-[9px] font-bold tracking-[0.2em] text-gold uppercase">
                            Bolivia · Sudamérica
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            Arrastra cualquier esquina →
                          </p>
                        </div>
                        <img
                          src={ELVIS_PERSONAL_LOGO_URL}
                          alt="ES Crest"
                          className="h-10 w-10 rounded-full border border-gold/40 object-cover"
                        />
                      </div>
                    </div>
                  </div>
                );
              }

              const isLeftSheet = idx % 2 === 0;
              return (
                <div
                  key={page.id}
                  data-density="soft"
                  className="magazine-leaf relative h-full w-full overflow-hidden bg-[#f4efe8]"
                >
                  <div className="relative flex h-full w-full items-center justify-center bg-[#181617]">
                    <img
                      src={page.imageUrl}
                      alt={page.title}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 w-10 ${
                        isLeftSheet
                          ? "right-0 bg-gradient-to-l from-black/55 via-black/15 to-transparent"
                          : "left-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent"
                      }`}
                    />
                  </div>
                </div>
              );
            })}

            <div
              data-density="soft"
              className="magazine-leaf relative h-full w-full overflow-hidden bg-[#090606] text-foreground"
            >
              <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,oklch(0.32_0.14_24/40%)_0%,#070505_75%)] p-8 text-center">
                <img
                  src={ELVIS_PERSONAL_LOGO_URL}
                  alt="Elvis Sossa Tattooart"
                  className="h-24 w-24 rounded-full border-2 border-gold/50 object-cover shadow-2xl"
                />
                <p className="mt-5 text-xs font-bold tracking-[0.26em] text-gold uppercase">
                  {STUDIO_INFO.name}
                </p>
                <p className="mt-2 text-sm text-foreground/85">{STUDIO_INFO.address}</p>
                <p className="mt-1 text-xs text-primary">WhatsApp {STUDIO_INFO.whatsappDisplay}</p>
                <p className="mt-1 text-xs text-muted-foreground">{STUDIO_INFO.email}</p>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={pageIndex >= totalPages - 1}
          onClick={() => flipRef.current?.flipNext()}
          aria-label="Hoja siguiente"
          className="cta-crimson absolute right-0 z-30 flex h-10 w-10 items-center justify-center rounded-full shadow-xl transition-all hover:scale-110 disabled:opacity-20 sm:h-12 sm:w-12"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <p
        onClick={(e) => e.stopPropagation()}
        className="text-[10px] tracking-[0.18em] text-white/60 uppercase"
      >
        Arrastra las esquinas o usa ← → para hojear la revista
      </p>
    </div>
  );
}
