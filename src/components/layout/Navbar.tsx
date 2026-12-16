import { useState } from "react";
import { Menu, X } from "lucide-react";
import { buildWhatsAppUrl, STUDIO_INFO, STUDIO_LOGO_URL } from "@/data/elvis-sossa";

const NAV_LINKS = [
  { label: "INICIO", href: "#inicio" },
  { label: "ARTISTAS", href: "#elvis" },
  { label: "TRAYECTORIA", href: "#trayectoria" },
  { label: "PREMIOS", href: "#premios" },
  { label: "ESTUDIO", href: "#estudio" },
  { label: "PORTAFOLIO", href: "#portafolio" },
  { label: "STORE", href: "#store" },
  { label: "COTIZAR", href: "#precios" },
] as const;

export function BrandMark() {
  return (
    <a
      href="#inicio"
      aria-label={`${STUDIO_INFO.name} — Inicio`}
      className="group flex items-center gap-3 focus-visible:outline-none"
    >
      <img
        src={STUDIO_LOGO_URL}
        alt="Logo Cochabamba Ink Tattoo Studio"
        className="h-9 w-auto max-w-[130px] object-contain drop-shadow-[0_4px_16px_oklch(0.585_0.235_25/45%)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:h-12 sm:max-w-none md:h-13"
      />
    </a>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const bookingUrl = buildWhatsAppUrl(
    "Hola Cochabamba Ink Tattoo Studio, quiero reservar una cita con Elvis Sossa.",
  );

  return (
    <header className="relative z-40 w-full px-5 pt-5 md:px-10 md:pt-7">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
        <BrandMark />

        <nav
          aria-label="Navegación principal"
          className="pill-nav-glass hidden items-center gap-5 rounded-full px-7 py-3.5 xl:flex 2xl:gap-8"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[11px] font-medium tracking-[0.18em] text-foreground/85 transition-colors duration-200 hover:text-gold"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-crimson inline-flex items-center justify-center rounded-full px-5 py-2.5 text-[11px] font-bold tracking-[0.14em] uppercase sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.16em] md:px-8"
          >
            RESERVAR
          </a>

          <button
            type="button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="pill-nav-glass inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:border-gold/60 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Menú móvil"
          className="pill-nav-glass animate-hero-rise mt-4 flex flex-col gap-1 rounded-3xl p-4 xl:hidden"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-2xl px-4 py-3 text-xs font-medium tracking-[0.2em] text-foreground/90 transition-colors hover:bg-primary/15 hover:text-gold"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
