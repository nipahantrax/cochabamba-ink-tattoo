/**
 * Default CMS state hydration & normalization helpers.
 *
 * Ensures built-in bundled media paths always resolve from the current Vite build
 * unless explicitly overridden by a Vercel Blob HTTPS URL, and protects founder
 * Elvis Sossa's core layout guarantees so CMS edits never break page design.
 */
import {
  CAROUSEL_ARTISTS,
  STUDIO_TEAM,
  STUDIO_WORKS,
} from "@/data/elvis-sossa";
import type {
  ResidentArtistProfile,
  StudioArtist,
  StudioCmsState,
  TattooStyle,
  TattooWork,
} from "@/types/studio";

export const PORTFOLIO_STYLE_OPTIONS: readonly TattooStyle[] = [
  "Realismo",
  "Blackwork",
  "Neo Tradicional",
  "New School",
  "Japonés",
  "Tradicional",
  "Fine Line",
  "Piercing",
];

function isExternalOrPublicUrl(url: string | undefined): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/videos/");
}

const DEFAULT_WORKS_BY_ID = new Map(STUDIO_WORKS.map((w) => [w.id, w]));
const DEFAULT_ARTISTS_BY_ID = new Map(CAROUSEL_ARTISTS.map((a) => [a.id, a]));
const DEFAULT_TEAM_BY_NAME = new Map(STUDIO_TEAM.map((t) => [t.name.toLowerCase(), t]));

export function createTeamEntryFromArtist(
  artist: ResidentArtistProfile,
  existingSummary?: string,
): StudioArtist {
  const firstParagraph = artist.bio.split("\n\n").find((p) => p.trim().length > 0)?.trim() ?? "";
  const autoBio =
    existingSummary?.trim() ||
    (firstParagraph.length > 170 ? `${firstParagraph.slice(0, 167).trimEnd()}...` : firstParagraph) ||
    artist.experienceDesc ||
    `Artista de Cochabamba Ink especializado en ${artist.specialty}.`;

  return {
    name: artist.name,
    role: artist.isFounder
      ? "Director · Master Tattoo Artist"
      : artist.role.slice(0, 60),
    specialty: artist.specialty.slice(0, 90),
    bio: autoBio,
    featured: Boolean(artist.isFounder),
  };
}

export function buildDefaultStudioCmsState(): StudioCmsState {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    artists: CAROUSEL_ARTISTS.map((a) => ({ ...a, portfolioIds: [...a.portfolioIds] })),
    works: STUDIO_WORKS.map((w) => ({ ...w })),
    team: STUDIO_TEAM.map((t) => ({ ...t })),
  };
}

export function hydrateStudioCmsState(raw?: Partial<StudioCmsState> | null): StudioCmsState {
  const fallback = buildDefaultStudioCmsState();
  if (!raw || !Array.isArray(raw.artists) || raw.artists.length === 0) {
    return fallback;
  }

  const rawWorks = Array.isArray(raw.works) && raw.works.length > 0 ? raw.works : fallback.works;
  const works: TattooWork[] = [];
  const seenWorkIds = new Set<string>();

  for (const w of rawWorks) {
    if (!w || typeof w.id !== "string" || !w.id.trim()) continue;
    if (seenWorkIds.has(w.id)) continue;
    seenWorkIds.add(w.id);

    const builtIn = DEFAULT_WORKS_BY_ID.get(w.id);
    const resolvedImageUrl = isExternalOrPublicUrl(w.imageUrl)
      ? w.imageUrl
      : (builtIn?.imageUrl ?? w.imageUrl);
    if (!resolvedImageUrl) continue;

    const resolvedVideoUrl = isExternalOrPublicUrl(w.videoUrl) ? w.videoUrl : builtIn?.videoUrl;

    works.push({
      id: w.id,
      title: String(w.title || builtIn?.title || "Pieza de Estudio").slice(0, 80),
      style: PORTFOLIO_STYLE_OPTIONS.includes(w.style)
        ? w.style
        : (builtIn?.style ?? "Realismo"),
      imageUrl: resolvedImageUrl,
      ...(resolvedVideoUrl ? { videoUrl: resolvedVideoUrl } : {}),
    });
  }

  const validWorkIds = new Set(works.map((w) => w.id));
  const rawTeamByName = new Map(
    (Array.isArray(raw.team) ? raw.team : []).map((t) => [t.name.toLowerCase(), t]),
  );

  const artists: ResidentArtistProfile[] = [];
  const seenArtistIds = new Set<string>();

  for (const a of raw.artists) {
    if (!a || typeof a.id !== "string" || !a.id.trim()) continue;
    if (seenArtistIds.has(a.id)) continue;
    seenArtistIds.add(a.id);

    const builtIn = DEFAULT_ARTISTS_BY_ID.get(a.id);
    const isFounder = a.id === "elvis" || Boolean(builtIn?.isFounder);

    const avatarUrl = isExternalOrPublicUrl(a.avatarUrl)
      ? a.avatarUrl
      : (builtIn?.avatarUrl ?? a.avatarUrl);
    const heroImageUrl = isExternalOrPublicUrl(a.heroImageUrl)
      ? a.heroImageUrl
      : (builtIn?.heroImageUrl ?? a.heroImageUrl);

    if (!avatarUrl || !heroImageUrl) continue;

    const portfolioIds = (Array.isArray(a.portfolioIds) ? a.portfolioIds : [])
      .filter((id): id is string => typeof id === "string" && validWorkIds.has(id));

    artists.push({
      id: a.id,
      name: String(a.name || builtIn?.name || "Artista").slice(0, 28),
      role: String(a.role || builtIn?.role || "Artista Residente · Cochabamba Ink").slice(0, 58),
      heroEyebrow: String(
        a.heroEyebrow || builtIn?.heroEyebrow || `${a.specialty || "Arte Corporal"} · Cochabamba Ink`,
      ).slice(0, 64),
      specialty: String(a.specialty || builtIn?.specialty || "Tatuaje de Autor").slice(0, 96),
      experience: String(a.experience || builtIn?.experience || "100%").slice(0, 8),
      experienceLabel: (a.experienceLabel || builtIn?.experienceLabel || "Años").slice(0, 18),
      experienceDesc: (
        a.experienceDesc ||
        builtIn?.experienceDesc ||
        "Trayectoria profesional en Cochabamba Ink"
      ).slice(0, 96),
      focusStat: String(a.focusStat || builtIn?.focusStat || "Cochabamba Ink").slice(0, 28),
      avatarUrl,
      heroImageUrl,
      portfolioIds,
      bio: String(a.bio || builtIn?.bio || "").slice(0, 2400),
      isFounder,
      ...(Boolean(a.hidden) && !isFounder ? { hidden: true } : {}),
    });
  }

  // Always guarantee Founder Elvis Sossa stays in the roster
  if (!artists.some((a) => a.id === "elvis")) {
    const elvisDefault = fallback.artists.find((a) => a.id === "elvis");
    if (elvisDefault) artists.unshift(elvisDefault);
  }

  const team: StudioArtist[] = artists.map((artist) => {
    const existingRaw = rawTeamByName.get(artist.name.toLowerCase());
    const existingDefault = DEFAULT_TEAM_BY_NAME.get(artist.name.toLowerCase());
    return createTeamEntryFromArtist(artist, existingRaw?.bio ?? existingDefault?.bio);
  });

  return {
    version: 1,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
    artists,
    works,
    team,
  };
}
