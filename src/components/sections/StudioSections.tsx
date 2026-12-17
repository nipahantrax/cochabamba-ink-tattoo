import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  Facebook,
  Gavel,
  GraduationCap,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  CAROUSEL_ARTISTS,
  ELVIS_AVATAR_URL,
  ELVIS_CHRONOLOGY,
  ELVIS_INTERVIEW,
  ELVIS_PERSONAL_LOGO_URL,
  ELVIS_RECOGNITIONS,
  PRICING_TIERS,
  STORE_DROPS,
  STUDIO_BANNER_URL,
  STUDIO_INFO,
  STUDIO_PROCESS,
  STUDIO_SERVICES,
  STUDIO_TEAM,
  STUDIO_WORKS,
  type InterviewTopic,
  type RecognitionCategory,
  type TattooWork,
} from "@/data/elvis-sossa";
import { BrandMark } from "@/components/layout/Navbar";
import { ArtistGalleryCarousel } from "@/components/gallery/ArtistGalleryCarousel";
import { DossierFlipbookModal } from "@/components/dossier/DossierFlipbook";

const STYLES = [
  "Todos",
  "Japonés",
  "Realismo",
  "Blackwork",
  "Tradicional",
  "Neo Tradicional",
  "New School",
  "Fine Line",
] as const;

const RECOGNITION_TABS: RecognitionCategory[] = ["Todos", "Premios", "Jurado", "Organizador"];
const INTERVIEW_TOPICS: InterviewTopic[] = [
  "Origen & Evolución",
  "Técnica & Estilo Libre",
  "Convenciones & Premios",
  "Legado & Filosofía",
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px -8px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-700 will-change-[opacity,transform] ${
        visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-7 scale-[0.985] opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function StudioSections({
  activeArtistIndex: controlledArtistIndex,
  onPrevArtist,
  onNextArtist,
  onSelectArtist,
}: {
  activeArtistIndex?: number;
  onPrevArtist?: () => void;
  onNextArtist?: () => void;
  onSelectArtist?: (idx: number) => void;
} = {}) {
  const [activeStyle, setActiveStyle] = useState<(typeof STYLES)[number]>("Todos");
  const [activeRecognition, setActiveRecognition] = useState<RecognitionCategory>("Todos");
  const [activeInterviewTopic, setActiveInterviewTopic] =
    useState<InterviewTopic>("Origen & Evolución");
  const [selectedWork, setSelectedWork] = useState<TattooWork | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [internalArtistIndex, setInternalArtistIndex] = useState(0);
  const [activeEra, setActiveEra] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);

  const activeArtistIndex = controlledArtistIndex ?? internalArtistIndex;
  const setActiveArtistIndex = onSelectArtist ?? setInternalArtistIndex;

  const currentArtist = CAROUSEL_ARTISTS[activeArtistIndex] ?? CAROUSEL_ARTISTS[0]!;

  function prevArtist() {
    if (onPrevArtist) onPrevArtist();
    else setActiveArtistIndex((activeArtistIndex - 1 + CAROUSEL_ARTISTS.length) % CAROUSEL_ARTISTS.length);
  }

  function nextArtist() {
    if (onNextArtist) onNextArtist();
    else setActiveArtistIndex((activeArtistIndex + 1) % CAROUSEL_ARTISTS.length);
  }

  function scrollToEra(index: number) {
    const clamped = Math.max(0, Math.min(ELVIS_CHRONOLOGY.length - 1, index));
    setActiveEra(clamped);
    const container = timelineRef.current;
    if (!container) return;
    const card = container.children[clamped] as HTMLElement | undefined;
    if (card) {
      container.scrollTo({
        left: card.offsetLeft - 20,
        behavior: "smooth",
      });
    }
  }

  const artistWorks = STUDIO_WORKS.filter((w) => currentArtist.portfolioIds.includes(w.id));

  const visibleWorks =
    activeStyle === "Todos" || !currentArtist.isFounder
      ? artistWorks
      : artistWorks.filter((w) => w.style === activeStyle);

  const visibleRecognitions =
    activeRecognition === "Todos"
      ? ELVIS_RECOGNITIONS
      : ELVIS_RECOGNITIONS.filter((r) => r.category === activeRecognition);

  return (
    <>
      {/* 1. PERFIL DEL ARTISTA ACTIVO (ELVIS SOSSA O RESIDENTE SELECCIONADO EN EL HERO) */}
      <section
        id="elvis"
        className="scroll-mt-6 relative w-full overflow-x-clip py-16 md:py-28"
        style={{
          background:
            "radial-gradient(50% 60% at 85% 45%, oklch(0.42 0.16 24 / 22%) 0%, oklch(0.7665 0.1387 91.06 / 8%) 48%, transparent 74%)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          {currentArtist.isFounder ? (
            <div className="grid gap-10 md:grid-cols-12 md:items-center">
              <Reveal className="min-w-0 md:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] text-gold-bright uppercase">
                    <Crown className="h-3.5 w-3.5 text-gold" />
                    Artista Principal & Fundador
                  </div>
                  <a
                    href="#premios"
                    className="inline-flex items-center gap-2 rounded-full border border-primary/55 bg-primary/15 px-4 py-1.5 text-[11px] font-bold tracking-[0.16em] text-foreground uppercase transition-colors hover:border-gold/60 hover:text-gold-bright"
                  >
                    <Trophy className="h-3.5 w-3.5 text-primary" />
                    Organizadores · Convención de Tatuajes en Cochabamba
                  </a>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-primary/80 bg-black ring-1 ring-gold/40 shadow-[0_0_24px_oklch(0.585_0.235_25/35%)] sm:h-24 sm:w-24">
                      <img
                        src={ELVIS_AVATAR_URL}
                        alt={STUDIO_INFO.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-gold/45 bg-black shadow-lg sm:h-16 sm:w-16">
                      <img
                        src={ELVIS_PERSONAL_LOGO_URL}
                        alt="Marca Personal Elvis Sossa Tattooart"
                        className="h-full w-full scale-105 object-cover"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h2
                      className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      Elvis Sossa
                    </h2>
                    <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-gold uppercase sm:text-sm">
                      {STUDIO_INFO.fullName} · Artista Innato
                    </p>
                  </div>
                </div>

                <div className="mt-6 max-w-2xl space-y-3 text-base leading-relaxed text-muted-foreground">
                  <p>
                    <strong className="text-foreground">Artista innato</strong> y referente del{" "}
                    <strong className="text-gold-bright">tatuaje estilo libre boliviano</strong>,
                    definido en una palabra: <strong className="text-primary">Evolución</strong>.
                    Pasó del trabajo en la construcción a fundar{" "}
                    <strong className="text-gold-bright">{STUDIO_INFO.name}</strong>, formarse en
                    Buenos Aires junto a{" "}
                    <strong className="text-foreground">
                      Guillermo Caldentey (Canserbero Tattoo Supply)
                    </strong>{" "}
                    en arte y mecánica de máquinas, y liderar el{" "}
                    <strong className="text-foreground">Cochabamba Tattoo Fest</strong> y el
                    Panamericano de Tatuajes.
                  </p>
                  <p className="text-sm text-foreground/85 italic">
                    “{ELVIS_INTERVIEW.leadQuote}”
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-foreground/85">
                  <span className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-4 py-2">
                    <GraduationCap className="h-4 w-4 text-gold" />
                    Artista Innato · Trayectoria desde 2009
                  </span>
                  <span className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-4 py-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    {STUDIO_INFO.address}
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setBookOpen(true)}
                    className="cta-crimson border border-gold/45 inline-flex items-center gap-3 rounded-full py-3 pr-3 pl-6 text-xs font-bold tracking-[0.16em] uppercase"
                  >
                    <BookOpen className="h-4 w-4 text-gold-bright" />
                    Abrir Revista Digital (45 Págs)
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background text-gold">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      "Hola Elvis Sossa, quiero agendar una consulta personalizada en Cochabamba Ink.",
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-crimson inline-flex items-center gap-3 rounded-full px-6 py-3 text-xs font-bold tracking-[0.16em] uppercase"
                  >
                    Agendar con Elvis
                  </a>
                  <a
                    href="#trayectoria"
                    className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold tracking-[0.16em] text-foreground uppercase transition-colors hover:border-gold/60 hover:text-gold"
                  >
                    Ver Cronología
                  </a>
                </div>
              </Reveal>

              <Reveal delay={120} className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:col-span-5">
                <button
                  type="button"
                  onClick={() => setBookOpen(true)}
                  className="group border-gold-luxe col-span-2 flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-[#181010] via-[#0e0a0a] to-[#1a0d0e] p-5 text-left transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-center gap-4">
                    <div className="border-gold-luxe flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black shadow-[0_10px_25px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:rotate-[-4deg] group-hover:scale-105">
                      <img
                        src={ELVIS_PERSONAL_LOGO_URL}
                        alt="Portada Revista Digital Elvis Sossa"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                        Dossier Interactivo · Efecto Flip 3D
                      </p>
                      <p className="mt-1 text-base font-bold text-foreground sm:text-lg">
                        Revista Oficial de Elvis Sossa
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Currículum, premios, jurado y 44+ convenciones
                      </p>
                    </div>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-background">
                    <BookOpen className="h-4 w-4" />
                  </span>
                </button>
                <div className="pill-nav-glass border-gold-luxe min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-gold sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    16+
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    Años tatuando profesionalmente (desde 2009)
                  </p>
                </div>
                <div className="pill-nav-glass min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-primary sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    44+
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    Convenciones globales e internacionales
                  </p>
                </div>
                <div className="pill-nav-glass min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-primary sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    100%
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    Material estéril y descartable
                  </p>
                </div>
                <div className="pill-nav-glass border-gold-luxe min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-gold sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    5 Ed.
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    Cochabamba Tattoo Fest organizados
                  </p>
                </div>
                <div className="pill-nav-glass col-span-2 min-w-0 overflow-hidden rounded-3xl p-5 sm:p-6">
                  <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                    Contacto Directo del Estudio
                  </p>
                  <p className="mt-1.5 break-words text-lg font-semibold text-foreground sm:text-xl">
                    WhatsApp {STUDIO_INFO.whatsappDisplay}
                  </p>
                  <p className="mt-1 break-all text-xs text-muted-foreground">{STUDIO_INFO.email}</p>
                </div>
              </Reveal>
            </div>
          ) : (
            <div className="grid gap-10 md:grid-cols-12 md:items-center">
              <div className="min-w-0 md:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.2em] text-primary uppercase">
                  <Users className="h-3.5 w-3.5 text-gold" />
                  {currentArtist.role}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-4 sm:flex-nowrap">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-primary/80 bg-black ring-1 ring-gold/40 shadow-[0_0_24px_oklch(0.585_0.235_25/35%)] sm:h-24 sm:w-24">
                    <img
                      src={currentArtist.avatarUrl}
                      alt={currentArtist.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2
                      className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {currentArtist.name}
                    </h2>
                    <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-gold uppercase sm:text-sm">
                      {currentArtist.specialty}
                    </p>
                  </div>
                </div>

                <div className="mt-6 max-w-2xl space-y-3.5 text-base leading-relaxed text-muted-foreground">
                  {currentArtist.bio.split("\n\n").map((paragraph, idx, arr) => (
                    <p
                      key={idx}
                      className={
                        arr.length > 1 && idx === 0
                          ? "text-lg font-semibold text-foreground"
                          : arr.length > 1 && idx === arr.length - 1
                            ? "font-medium text-gold-bright italic"
                            : undefined
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-4">
                  <a
                    href={buildWhatsAppUrl(
                      `Hola Cochabamba Ink, quiero agendar una cita con ${currentArtist.name}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-crimson inline-flex items-center gap-3 rounded-full py-3 pr-3 pl-6 text-xs font-bold tracking-[0.16em] uppercase"
                  >
                    Agendar con {currentArtist.name}
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background text-primary">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveArtistIndex(0)}
                    className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold tracking-[0.16em] text-foreground uppercase transition-colors hover:border-gold/60 hover:text-gold"
                  >
                    Ver Fundador (Elvis Sossa)
                  </button>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:col-span-5">
                <div className="pill-nav-glass border-gold-luxe min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-primary sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {currentArtist.experience}
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    {currentArtist.experienceDesc ?? "Años de experiencia en estudio"}
                  </p>
                </div>
                <div className="pill-nav-glass min-w-0 overflow-hidden rounded-3xl p-4 sm:p-6">
                  <p
                    className="text-2xl font-extrabold text-gold sm:text-3xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    100%
                  </p>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    {currentArtist.focusStat} · Material estéril
                  </p>
                </div>
                <div className="pill-nav-glass col-span-2 min-w-0 overflow-hidden rounded-3xl p-5 sm:p-6">
                  <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                    Estudio Anfitrión
                  </p>
                  <p className="mt-1.5 text-lg font-semibold text-foreground sm:text-xl">
                    {STUDIO_INFO.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{STUDIO_INFO.address}</p>
                </div>
              </div>
            </div>
          )}

          {/* GALERÍA INTERACTIVA 3D DEL ARTISTA ACTIVO (ELVIS, MANALII, PAUL Y FUTUROS ARTISTAS) */}
          <ArtistGalleryCarousel
            artistName={currentArtist.name}
            artistRole={currentArtist.role}
            works={artistWorks}
            onSelectWork={setSelectedWork}
          />

          {/* ENTREVISTA INTERNACIONAL WORLD TATTOO EVENTS (EXCLUSIVA DE ELVIS SOSSA) */}
          {currentArtist.isFounder && (
            <div
              id="entrevista"
              className="mt-16 w-full overflow-hidden rounded-[2rem] border border-gold/25 bg-gradient-to-br from-[#160b0c] via-[#0b0708] to-[#130a0b] p-5 sm:p-10 md:mt-20"
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-3xl">
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-gold-bright uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    {ELVIS_INTERVIEW.publication} · {ELVIS_INTERVIEW.date}
                  </div>
                  <h3
                    className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {ELVIS_INTERVIEW.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {ELVIS_INTERVIEW.intro}
                  </p>
                </div>

                <a
                  href={ELVIS_INTERVIEW.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-gold inline-flex shrink-0 items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase lg:self-auto"
                >
                  Perfil World Tattoo Events
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>

              {/* 3 Signature Philosophy Pillars */}
              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {ELVIS_INTERVIEW.pillars.map((pillar) => (
                  <div
                    key={pillar.label}
                    className="pill-nav-glass rounded-2xl border border-gold/20 p-5"
                  >
                    <p className="text-[10px] font-bold tracking-[0.22em] text-gold uppercase">
                      {pillar.label}
                    </p>
                    <p
                      className="mt-1.5 text-lg font-bold text-foreground sm:text-xl"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {pillar.value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Topic Tabs */}
              <div className="mt-8 flex flex-wrap gap-2">
                {INTERVIEW_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setActiveInterviewTopic(topic)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-all ${
                      activeInterviewTopic === topic
                        ? "bg-primary text-primary-foreground shadow-[0_0_20px_oklch(0.55_0.24_25/40%)]"
                        : "pill-nav-glass text-foreground/80 hover:border-gold/50 hover:text-gold"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {/* Filtered Q&A Cards */}
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ELVIS_INTERVIEW.highlights
                  .filter((item) => item.topic === activeInterviewTopic)
                  .map((qa) => (
                    <article
                      key={qa.number}
                      className="tattoo-flank-card flex flex-col justify-between rounded-2xl border border-white/10 p-5"
                    >
                      <div>
                        <span className="text-xs font-extrabold tracking-[0.2em] text-primary">
                          {qa.number}
                        </span>
                        <h4 className="mt-2 text-sm font-bold text-gold-bright sm:text-base">
                          {qa.question}
                        </h4>
                        <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {qa.answer}
                        </p>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. CRONOLOGÍA DE TRAYECTORIA ESTILO CARRUSEL */}
      <section
        id="trayectoria"
        className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28"
        style={{
          background:
            "radial-gradient(45% 50% at 15% 50%, oklch(0.45 0.18 24 / 16%) 0%, transparent 72%)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.24em] text-gold uppercase">
                Línea de Tiempo Profesional
              </p>
              <h2
                className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Cronología de <span className="text-primary">Maestría</span>
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                Desliza cada etapa desde sus primeros trazos hasta dirigir Cochabamba Ink Tattoo
                Studio.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToEra(activeEra - 1)}
                disabled={activeEra === 0}
                aria-label="Etapa anterior"
                className="pill-nav-glass flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-35"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToEra(activeEra + 1)}
                disabled={activeEra === ELVIS_CHRONOLOGY.length - 1}
                aria-label="Siguiente etapa"
                className="cta-crimson flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-35"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </Reveal>

          {/* Year Selector Pills */}
          <div className="no-scrollbar mt-8 flex w-full max-w-full gap-2 overflow-x-auto pb-2">
            {ELVIS_CHRONOLOGY.map((item, idx) => (
              <button
                key={item.period}
                type="button"
                onClick={() => scrollToEra(idx)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold tracking-[0.12em] uppercase transition-all ${
                  activeEra === idx
                    ? "bg-primary text-primary-foreground shadow-[0_6px_20px_oklch(0.585_0.235_25/45%)]"
                    : "pill-nav-glass text-foreground/80 hover:border-gold/50 hover:text-gold"
                }`}
              >
                {item.period}
              </button>
            ))}
          </div>

          {/* Horizontal Carousel Track */}
          <div
            ref={timelineRef}
            className="mt-6 flex w-full max-w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-4 scroll-smooth sm:gap-5"
          >
            {ELVIS_CHRONOLOGY.map((item, idx) => (
              <div
                key={item.period}
                onClick={() => setActiveEra(idx)}
                className={`tattoo-flank-card w-[calc(100vw-3rem)] max-w-[420px] shrink-0 snap-start rounded-3xl p-5 transition-all sm:w-[420px] sm:p-7 ${
                  activeEra === idx ? "border-primary/60 ring-1 ring-gold/30" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold tracking-[0.14em] text-primary uppercase">
                    <Calendar className="h-3.5 w-3.5 text-gold" />
                    {item.period}
                  </span>
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                    {item.badge}
                  </span>
                </div>

                <h3
                  className="mt-4 text-xl font-bold text-foreground sm:text-2xl"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  {item.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-gold">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.place}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
                <ul className="mt-4 space-y-1.5 border-t border-border/50 pt-3 text-xs text-foreground/85">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PALMARÉS INTERNACIONAL, JURADO & CONVENCIONES */}
      <section id="premios" className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.24em] text-gold uppercase">
                Reconocimiento Internacional
              </p>
              <h2
                className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Premios, Jurado & <span className="text-primary">Convenciones</span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Trofeos oficiales en Perú, Argentina, Chile, Colombia y Bolivia, participación como
                jurado internacional y dirección de festivales panamericanos.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {RECOGNITION_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveRecognition(tab)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-200 ${
                    activeRecognition === tab
                      ? "bg-gold text-background shadow-[0_6px_20px_oklch(0.7665_0.1387_91.06/40%)]"
                      : "pill-nav-glass text-foreground/80 hover:border-gold/50 hover:text-gold"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRecognitions.map((rec, index) => (
              <Reveal key={`${rec.year}-${rec.title}`} delay={Math.min(index * 45, 260)}>
                <div className="tattoo-flank-card border-gold-luxe flex h-full flex-col justify-between rounded-3xl p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-gold uppercase">
                        {rec.category === "Premios" && <Trophy className="h-4 w-4 text-gold" />}
                        {rec.category === "Jurado" && <Gavel className="h-4 w-4 text-primary" />}
                        {rec.category === "Organizador" && <Award className="h-4 w-4 text-gold" />}
                        {rec.category}
                      </span>
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-bold text-gold-bright">
                        {rec.year}
                      </span>
                    </div>

                    <h3
                      className="mt-4 text-lg font-bold text-foreground sm:text-xl"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {rec.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-primary uppercase">
                      {rec.event} · {rec.location}
                    </p>
                  </div>

                  <p className="mt-4 border-t border-border/50 pt-3 text-xs leading-relaxed text-muted-foreground">
                    {rec.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COCHABAMBA INK TATTOO STUDIO & EQUIPO */}
      <section
        id="estudio"
        className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28"
        style={{
          background:
            "radial-gradient(50% 60% at 50% 30%, oklch(0.38 0.16 24 / 22%) 0%, transparent 72%)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="border-gold-luxe overflow-hidden rounded-3xl bg-black shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
                <img
                  src={STUDIO_BANNER_URL}
                  alt="Cochabamba Ink Tattoo Studio — Banner oficial"
                  className="w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.24em] text-gold uppercase">
                El Estudio en el Corazón de Sudamérica
              </p>
              <h2
                className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Cochabamba <span className="text-primary">Ink</span>{" "}
                <span className="text-foreground">Studio</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Fundado en agosto de 2017 en <strong className="text-foreground">{STUDIO_INFO.address}</strong>,
                Cochabamba Ink reúne bajo la dirección de <strong className="text-gold-bright">Elvis Sossa</strong>{" "}
                a un equipo multidisciplinario de artistas residentes e invitados. Cada proyecto se
                diseña a medida bajo protocolos hospitalarios de bioseguridad y pigmentos certificados.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="pill-nav-glass rounded-2xl p-4">
                  <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold uppercase">
                    <Users className="h-4 w-4" />
                    Estudio Multi-Artista
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Especialistas por estilo para garantizar resultados de nivel de convención en
                    cada sesión.
                  </p>
                </div>
                <div className="pill-nav-glass rounded-2xl p-4">
                  <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-primary uppercase">
                    <Sparkles className="h-4 w-4" />
                    Protocolo 100% Estéril
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Agujas descartables, tintas certificadas y cabinas privadas en Calle Baptista.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STUDIO_TEAM.map((member, index) => (
              <Reveal key={member.name} delay={index * 90} className="h-full">
                <div
                  className={`tattoo-flank-card flex h-full flex-col justify-between rounded-3xl p-7 ${
                    member.featured ? "border-gold-luxe bg-gradient-to-b from-card to-background" : ""
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-bold tracking-[0.18em] uppercase ${
                        member.featured ? "text-gold" : "text-primary"
                      }`}
                    >
                      {member.role}
                    </p>
                    <h3
                      className="mt-3 text-2xl font-bold text-white"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {member.name}
                    </h3>
                    <p className="mt-2 text-xs font-semibold tracking-wide text-gold-bright">
                      {member.specialty}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      `Hola Cochabamba Ink, quiero consultar disponibilidad con ${member.name}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.15em] uppercase ${
                      member.featured ? "cta-gold" : "cta-crimson"
                    }`}
                  >
                    Consultar Agenda
                    <ChevronRight className="h-4 w-4" />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PORTAFOLIO */}
      <section id="portafolio" className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2
                className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Portafolio de <span className="text-white">{currentArtist.name}</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
                {currentArtist.isFounder
                  ? `Piezas realizadas en estudio por ${STUDIO_INFO.shortName}. Cada trazo está diseñado a medida y adaptado a la anatomía del cliente.`
                  : `Selección destacada de trabajos en ${currentArtist.specialty}.`}
              </p>
            </div>

            {currentArtist.isFounder && (
              <div className="flex flex-wrap gap-2">
                {STYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setActiveStyle(style)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-200 ${
                      activeStyle === style
                        ? "bg-primary text-primary-foreground"
                        : "pill-nav-glass text-foreground/80 hover:border-gold/50 hover:text-foreground"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            )}
          </Reveal>

          <div
            className={`mt-10 grid grid-cols-2 gap-3 sm:gap-4 ${
              currentArtist.isFounder ? "sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {visibleWorks.map((work, index) => (
              <Reveal key={work.id} delay={Math.min(index * 45, 280)} className="h-full min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedWork(work)}
                  className="tattoo-flank-card group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-[#100809] text-left focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none sm:rounded-3xl"
                >
                  <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#160b0c] via-[#0a0607] to-[#0e0708] p-1.5 sm:p-2">
                    {work.videoUrl ? (
                      <video
                        src={work.videoUrl}
                        poster={work.imageUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <img
                        src={work.imageUrl}
                        alt={`${work.title} — ${STUDIO_INFO.name}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between border-t border-white/10 bg-[#100809] px-3 py-2.5 sm:px-4 sm:py-3">
                    <p className="text-[9px] font-semibold tracking-[0.16em] text-gold uppercase sm:text-[10px] sm:tracking-[0.18em]">
                      {work.style}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-foreground sm:text-sm">
                      {work.title}
                    </p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-nav-glass border-gold-luxe inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 hover:text-gold"
            >
              <Instagram className="h-4 w-4 text-gold" />
              Instagram {STUDIO_INFO.instagramHandle}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={STUDIO_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-nav-glass inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 hover:border-primary/60 hover:text-primary"
            >
              <Facebook className="h-4 w-4 text-primary" />
              {STUDIO_INFO.facebookLabel}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 6. SERVICIOS & PROCESO DEL ESTUDIO */}
      <section id="servicios" className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal>
            <h2
              className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Especialidades del <span className="text-primary">Estudio</span>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STUDIO_SERVICES.map((service, index) => (
              <Reveal key={service.title} delay={index * 80} className="h-full">
                <div className="tattoo-flank-card border-gold-luxe h-full rounded-3xl p-7">
                  <span className="text-xs font-bold tracking-[0.2em] text-gold">
                    0{index + 1}
                  </span>
                  <h3
                    className="mt-4 text-xl font-bold text-foreground"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="mt-14">
            <p className="text-xs font-bold tracking-[0.22em] text-gold uppercase">
              Experiencia Cochabamba Ink
            </p>
            <h3
              className="mt-2 text-2xl font-bold text-foreground sm:text-3xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Tu pieza en <span className="text-primary">4 pasos</span>
            </h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STUDIO_PROCESS.map((item) => (
                <div key={item.step} className="pill-nav-glass rounded-2xl p-5">
                  <span className="text-xs font-extrabold tracking-[0.2em] text-gold">
                    PASO {item.step}
                  </span>
                  <h4 className="mt-2 text-base font-bold text-foreground">{item.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. STORE — PRÓXIMAMENTE */}
      <section
        id="store"
        className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-20 md:py-28"
        style={{
          background:
            "radial-gradient(45% 55% at 80% 50%, oklch(0.42 0.16 24 / 18%) 0%, transparent 72%)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-gold-bright uppercase">
                <ShoppingBag className="h-3.5 w-3.5 text-gold" />
                Próximamente
              </div>
              <h2
                className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Cochabamba Ink <span className="text-primary">Store</span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Muy pronto lanzaremos nuestra tienda oficial con indumentaria de colección,
                productos de aftercare y láminas de arte firmadas.
              </p>
            </div>

            <a
              href={buildWhatsAppUrl(
                "Hola Cochabamba Ink, quiero que me avisen cuando abra el Store oficial.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-crimson border border-gold/40 inline-flex shrink-0 items-center gap-2.5 rounded-full px-6 py-3 text-xs font-bold tracking-[0.16em] uppercase"
            >
              <ShoppingBag className="h-4 w-4 text-gold-bright" />
              Notificarme del Lanzamiento
            </a>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STORE_DROPS.map((item, idx) => (
              <Reveal key={item.name} delay={idx * 80} className="h-full">
                <div className="tattoo-flank-card border-gold-luxe flex h-full flex-col justify-between rounded-3xl p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-[0.18em] text-gold uppercase">
                        {item.tag}
                      </span>
                      <span className="rounded-full border border-primary/40 bg-primary/15 px-3 py-0.5 text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
                        Próximamente
                      </span>
                    </div>
                    <h3
                      className="mt-4 text-xl font-bold text-foreground sm:text-2xl"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PRECIOS / COTIZACIÓN */}
      <section id="precios" className="scroll-mt-6 w-full overflow-x-clip border-t border-border/60 py-24 md:min-h-[75vh] md:py-32">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Reveal className="max-w-2xl">
            <h2
              className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Cotiza tu <span className="text-primary">Sesión</span>
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Envíanos tu idea, zona del cuerpo y tamaño aproximado por WhatsApp para recibir una
              cotización personalizada del estudio.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PRICING_TIERS.map((tier, index) => (
              <Reveal key={tier.name} delay={index * 90} className="h-full">
                <div
                  className={`tattoo-flank-card flex h-full flex-col justify-between rounded-3xl p-7 ${
                    index === 2 ? "border-gold-luxe" : ""
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                      {tier.duration}
                    </p>
                    <h3
                      className="mt-3 text-2xl font-bold text-foreground"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {tier.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{tier.detail}</p>
                  </div>

                  <a
                    href={buildWhatsAppUrl(tier.prompt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-7 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-bold tracking-[0.16em] uppercase ${
                      index === 2 ? "cta-gold" : "cta-crimson"
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Cotizar por WhatsApp
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full overflow-x-clip border-t border-border/60 py-12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-5 lg:flex-row md:px-10">
          <BrandMark />

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs tracking-[0.14em] text-muted-foreground uppercase">
            <a
              href={STUDIO_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors hover:text-gold"
            >
              <MapPin className="h-3.5 w-3.5 text-gold" />
              {STUDIO_INFO.address}
            </a>
            <a
              href={buildWhatsAppUrl("Hola Cochabamba Ink, quiero más información.")}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gold"
            >
              WhatsApp {STUDIO_INFO.whatsappDisplay}
            </a>
            <a
              href={`mailto:${STUDIO_INFO.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-gold"
            >
              <Mail className="h-3.5 w-3.5" />
              {STUDIO_INFO.email}
            </a>
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gold"
            >
              Instagram {STUDIO_INFO.instagramHandle}
            </a>
            <a
              href={STUDIO_INFO.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gold"
            >
              TikTok {STUDIO_INFO.tiktokHandle}
            </a>
            <a
              href={STUDIO_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gold"
            >
              Facebook
            </a>
          </div>
        </div>
      </footer>

      <DossierFlipbookModal open={bookOpen} onClose={() => setBookOpen(false)} />

      {/* LIGHTBOX */}
      {selectedWork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedWork.title}
          onClick={() => setSelectedWork(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-background/90 p-4 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-hero-rise border-gold-luxe relative my-auto flex max-h-[92dvh] w-full max-w-[min(calc(100vw-1.5rem),40rem)] flex-col overflow-hidden rounded-3xl bg-card shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedWork(null)}
              aria-label="Cerrar vista previa"
              className="pill-nav-glass absolute top-3.5 right-3.5 z-10 flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:text-gold sm:top-4 sm:right-4"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex max-h-[70dvh] w-full items-center justify-center overflow-hidden bg-[#080506] p-2 sm:p-3">
              {selectedWork.videoUrl ? (
                <video
                  src={selectedWork.videoUrl}
                  poster={selectedWork.imageUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="max-h-[66dvh] w-full object-contain"
                />
              ) : (
                <img
                  src={selectedWork.imageUrl}
                  alt={selectedWork.title}
                  className="max-h-[66dvh] w-full object-contain"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:p-5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  {selectedWork.style}
                </p>
                <p className="text-base font-bold break-words text-foreground sm:text-lg">
                  {selectedWork.title}
                </p>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Hola Cochabamba Ink, me gustó el tatuaje "${selectedWork.title}" y quiero cotizar algo similar.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-gold shrink-0 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase"
              >
                Cotizar
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
