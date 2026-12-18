/**
 * Full-Stage Cinematic Portfolio Lightbox.
 *
 * Expands any clicked portfolio piece to full viewport prominence with smooth
 * scale/blur entrance, directional transitions between pieces, touch swipe,
 * keyboard shortcuts (Escape / ArrowLeft / ArrowRight), and interactive zoom.
 */
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn, ZoomOut } from "lucide-react";
import { buildWhatsAppUrl, STUDIO_INFO, type TattooWork } from "@/data/elvis-sossa";

interface PortfolioLightboxProps {
  work: TattooWork | null;
  works: TattooWork[];
  artistName: string;
  onSelectWork: (work: TattooWork | null) => void;
}

export function PortfolioLightbox({
  work,
  works,
  artistName,
  onSelectWork,
}: PortfolioLightboxProps) {
  const [zoomed, setZoomed] = useState(false);
  const [direction, setDirection] = useState<"initial" | "next" | "prev">("initial");
  const [closing, setClosing] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const list = works.length > 0 ? works : work ? [work] : [];
  const currentIndex = work ? Math.max(0, list.findIndex((item) => item.id === work.id)) : 0;
  const activeWork = work ? (list[currentIndex] ?? work) : null;
  const hasMultiple = list.length > 1;

  function requestClose() {
    if (closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setClosing(false);
      setZoomed(false);
      setDirection("initial");
      onSelectWork(null);
    }, 180);
  }

  function stepWork(delta: 1 | -1) {
    if (!hasMultiple) return;
    setZoomed(false);
    setDirection(delta > 0 ? "next" : "prev");
    const nextIdx = (currentIndex + delta + list.length) % list.length;
    onSelectWork(list[nextIdx]!);
  }

  useEffect(() => {
    if (!work) {
      setZoomed(false);
      setDirection("initial");
      setClosing(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(ev: KeyboardEvent) {
      if (ev.key === "Escape") requestClose();
      if (ev.key === "ArrowRight") stepWork(1);
      if (ev.key === "ArrowLeft") stepWork(-1);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [work, currentIndex, list.length]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!activeWork) return null;

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || zoomed) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 42) return;
    stepWork(dx < 0 ? 1 : -1);
  }

  const stageAnimClass =
    direction === "next"
      ? "animate-lightbox-slide-next"
      : direction === "prev"
        ? "animate-lightbox-slide-prev"
        : "animate-lightbox-zoom";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeWork.title}
      onClick={requestClose}
      className={`animate-lightbox-backdrop fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#050304]/95 p-3 backdrop-blur-xl transition-opacity duration-200 sm:p-6 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Top Floating Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 flex w-full max-w-[1280px] items-center justify-between gap-3"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="pill-nav-glass shrink-0 rounded-full border-gold/40 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-gold tabular-nums uppercase">
            {String(currentIndex + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
          </span>
          <span className="hidden truncate text-xs font-medium tracking-[0.14em] text-foreground/80 uppercase sm:inline">
            {artistName} · {activeWork.style}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!activeWork.videoUrl && (
            <button
              type="button"
              onClick={() => setZoomed((v) => !v)}
              aria-label={zoomed ? "Alejar imagen" : "Ampliar detalle de imagen"}
              className={`pill-nav-glass flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
                zoomed
                  ? "border-gold bg-gold text-background"
                  : "text-foreground hover:border-gold/60 hover:text-gold"
              }`}
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              <span className="hidden sm:inline">{zoomed ? "Vista completa" : "Zoom 1.8x"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={requestClose}
            aria-label="Cerrar vista previa"
            className="pill-nav-glass flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:border-primary hover:bg-primary/25 hover:text-gold"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Full-Stage Expanded Media Area */}
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative flex min-h-0 w-full max-w-[1280px] flex-1 items-center justify-center py-2 transition-transform duration-200 sm:py-3 ${
          closing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Subtle studio crimson + metallic gold ambient backlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] sm:h-[460px] sm:w-[520px]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.55 0.23 25 / 32%) 0%, rgb(212 175 55 / 14%) 52%, transparent 74%)",
          }}
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={() => stepWork(-1)}
            aria-label="Pieza anterior"
            className="pill-nav-glass absolute left-1 z-30 flex h-10 w-10 items-center justify-center rounded-full border-gold/40 text-foreground shadow-2xl transition-all hover:scale-110 hover:border-gold hover:bg-primary/25 hover:text-gold sm:left-3 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        )}

        <div
          key={activeWork.id}
          className={`${stageAnimClass} relative z-10 flex h-full min-h-0 w-full items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-[#080506]/90 p-2 shadow-[0_32px_90px_rgba(0,0,0,0.95)] sm:rounded-3xl sm:p-4 ${
            hasMultiple ? "mx-11 sm:mx-16" : ""
          }`}
        >
          {activeWork.videoUrl ? (
            <video
              src={activeWork.videoUrl}
              poster={activeWork.imageUrl}
              autoPlay
              loop
              muted
              playsInline
              controls
              className="h-full w-full rounded-xl object-contain"
            />
          ) : (
            <img
              src={activeWork.imageUrl}
              alt={`${activeWork.title} — ${artistName} · ${STUDIO_INFO.name}`}
              onClick={() => setZoomed((v) => !v)}
              title={zoomed ? "Clic para volver al tamaño completo" : "Clic para hacer zoom"}
              className={`h-full w-full rounded-xl object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                zoomed ? "scale-[1.75] cursor-zoom-out" : "scale-100 cursor-zoom-in"
              }`}
            />
          )}
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={() => stepWork(1)}
            aria-label="Siguiente pieza"
            className="pill-nav-glass absolute right-1 z-30 flex h-10 w-10 items-center justify-center rounded-full border-gold/40 text-foreground shadow-2xl transition-all hover:scale-110 hover:border-gold hover:bg-primary/25 hover:text-gold sm:right-3 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        )}
      </div>

      {/* Bottom Info & Quick Thumbnail Switcher */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 flex w-full max-w-[1280px] flex-col gap-3"
      >
        {hasMultiple && (
          <div className="no-scrollbar mx-auto flex w-full max-w-full items-center justify-start gap-2 overflow-x-auto px-1 py-0.5 sm:justify-center">
            {list.map((item, idx) => {
              const isCurrent = item.id === activeWork.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isCurrent) return;
                    setZoomed(false);
                    setDirection(idx > currentIndex ? "next" : "prev");
                    onSelectWork(item);
                  }}
                  aria-label={`Ver ${item.title}`}
                  className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border transition-all duration-300 sm:h-12 sm:w-12 ${
                    isCurrent
                      ? "scale-105 border-gold ring-2 ring-gold/60 shadow-[0_0_16px_rgb(212_175_55/45%)]"
                      : "border-white/15 opacity-50 hover:opacity-90"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full bg-[#0a0607] object-contain p-0.5"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="pill-nav-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border-gold/30 px-4 py-3 sm:flex-nowrap sm:gap-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
              {activeWork.style}
            </p>
            <p className="truncate text-sm font-semibold text-white sm:text-base">
              {activeWork.title}
            </p>
          </div>
          <a
            href={buildWhatsAppUrl(
              `Hola Cochabamba Ink, me gustó el trabajo "${activeWork.title}" de ${artistName} y quiero cotizar algo similar.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-gold inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Cotizar
          </a>
        </div>
      </div>
    </div>
  );
}
