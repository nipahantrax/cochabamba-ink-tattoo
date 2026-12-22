/**
 * Domain types for Cochabamba Ink Tattoo Studio.
 *
 * Centralizes all strongly-typed models shared across the data layer,
 * Hero carousel, 3D coverflow gallery, interactive dossier magazine,
 * and studio sections.
 */

/** Supported tattoo and body-piercing style categories. */
export type TattooStyle =
  | "Japonés"
  | "Realismo"
  | "Blackwork"
  | "Tradicional"
  | "Neo Tradicional"
  | "New School"
  | "Fine Line"
  | "Piercing";

/** Individual portfolio piece (static WebP image or looping WebM/MP4 reel). */
export interface TattooWork {
  id: string;
  title: string;
  style: TattooStyle;
  imageUrl: string;
  /** Optional short muted loop rendered in place of the static image in galleries. */
  videoUrl?: string;
}

/** Career milestone displayed in the horizontal chronology carousel. */
export interface TimelineMilestone {
  period: string;
  title: string;
  place: string;
  summary: string;
  highlights: string[];
  badge: string;
}

/** Filter category for Elvis Sossa's awards, judging, and organized events. */
export type RecognitionCategory = "Todos" | "Premios" | "Jurado" | "Organizador";

/** Single verified award, international jury role, or organized festival record. */
export interface RecognitionItem {
  year: string;
  category: Exclude<RecognitionCategory, "Todos">;
  title: string;
  event: string;
  location: string;
  detail: string;
}

/** Team card displayed in the Studio Roster overview grid. */
export interface StudioArtist {
  name: string;
  role: string;
  specialty: string;
  bio: string;
  featured?: boolean;
}

/** Full interactive profile shown in the Hero carousel and artist detail view. */
export interface ResidentArtistProfile {
  id: string;
  name: string;
  role: string;
  heroEyebrow: string;
  specialty: string;
  experience: string;
  /** Optional unit label displayed next to `experience` in the Hero stat badge (defaults to "Años"). */
  experienceLabel?: string;
  /** Optional descriptive caption for the experience KPI card in the profile view. */
  experienceDesc?: string;
  focusStat: string;
  avatarUrl: string;
  /** Pre-normalized 720x1021 transparent WebP cutout aligned to Elvis's Hero framing. */
  heroImageUrl: string;
  /** Ordered list of `TattooWork.id` items belonging to this artist. */
  portfolioIds: string[];
  /** Single or multi-paragraph (`\n\n` separated) artist biography. */
  bio: string;
  /** Enables Founder-exclusive sections (45-page magazine, World Tattoo Events interview, chronology). */
  isFounder?: boolean;
  /** When true, temporarily hides this resident artist from the public site without deleting data. */
  hidden?: boolean;
}

/** Single page inside Elvis Sossa's 3D flipbook digital magazine. */
export interface DossierPage {
  id: string;
  chapter: "Portada" | "Currículum" | "Premios" | "Jurado" | "Organizadas" | "Asistidas";
  title: string;
  subtitle: string;
  imageUrl?: string;
  isCover?: boolean;
}

/** Thematic filter tab for Elvis Sossa's World Tattoo Events interview. */
export type InterviewTopic =
  | "Origen & Evolución"
  | "Técnica & Estilo Libre"
  | "Convenciones & Premios"
  | "Legado & Filosofía";

/** Single curated Q&A entry from the international magazine interview. */
export interface InterviewQA {
  number: string;
  topic: InterviewTopic;
  question: string;
  answer: string;
}

/** Dynamic studio state stored in Vercel Blob and synced across all visitors. */
export interface StudioCmsState {
  version: 1;
  updatedAt: string;
  artists: ResidentArtistProfile[];
  works: TattooWork[];
  team: StudioArtist[];
}

/** Authentication state for the Elvis Master Console. */
export interface MasterSessionStatus {
  authenticated: boolean;
  configured: boolean;
}
