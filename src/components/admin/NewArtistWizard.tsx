/**
 * Guided 5-Step Zero-Error Artist Wizard for Cochabamba Ink Master Account.
 *
 * Ensures every new or edited artist preserves the studio's exact Hero framing,
 * transparent cutout hygiene, typography limits, and portfolio style taxonomy.
 */
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  createTeamEntryFromArtist,
  PORTFOLIO_STYLE_OPTIONS,
} from "@/data/studio-cms-defaults";
import {
  analyzeHeroCutoutFile,
  normalizePortfolioWorkFile,
  renderNormalizedHeroAndAvatar,
  type AnalyzedHeroImage,
  type NormalizedAssetPayload,
} from "@/lib/image-processor";
import { uploadStudioMediaFn } from "@/lib/master-cms";
import type { ResidentArtistProfile, TattooStyle, TattooWork } from "@/types/studio";

interface DraftWorkItem {
  id: string;
  title: string;
  style: TattooStyle;
  previewUrl: string;
  existingImageUrl?: string;
  existingVideoUrl?: string;
  pendingAsset?: NormalizedAssetPayload;
}

interface NewArtistWizardProps {
  initialArtist?: ResidentArtistProfile | null;
  initialWorks?: TattooWork[];
  onCancel: () => void;
  onPublish: (payload: {
    artist: ResidentArtistProfile;
    works: TattooWork[];
    teamBioSummary: string;
  }) => Promise<void>;
}

const STEPS = [
  { number: 1, title: "Identidad" },
  { number: 2, title: "Foto sin Fondo" },
  { number: 3, title: "Biografía" },
  { number: 4, title: "Portafolio" },
  { number: 5, title: "Publicar" },
] as const;

const ROLE_PRESETS = [
  "Artista Residente · Cochabamba Ink",
  "Artista Residente · Black & Grey",
  "Artista Residente · Full Color",
  "Body Piercer & Bioseguridad",
  "Artista Invitado · Cochabamba Ink",
] as const;

const SPECIALTY_CHIPS: TattooStyle[] = [
  "Realismo",
  "Blackwork",
  "Neo Tradicional",
  "New School",
  "Japonés",
  "Tradicional",
  "Fine Line",
  "Piercing",
];

function slugifyId(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28) || `artista-${Date.now().toString().slice(-5)}`
  );
}

export function NewArtistWizard({
  initialArtist,
  initialWorks = [],
  onCancel,
  onPublish,
}: NewArtistWizardProps) {
  const isEditing = Boolean(initialArtist);
  const [step, setStep] = useState(1);

  // Step 1 fields
  const [name, setName] = useState(initialArtist?.name ?? "");
  const [role, setRole] = useState(initialArtist?.role ?? ROLE_PRESETS[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    if (!initialArtist?.specialty) return ["Blackwork", "Realismo"];
    return initialArtist.specialty
      .split("·")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
  });
  const [customSpecialty, setCustomSpecialty] = useState(initialArtist?.specialty ?? "");
  const [experience, setExperience] = useState(initialArtist?.experience ?? "5+");
  const [experienceLabel, setExperienceLabel] = useState(initialArtist?.experienceLabel ?? "Años");
  const [focusStat, setFocusStat] = useState(initialArtist?.focusStat ?? "Blackwork");
  const [heroEyebrow, setHeroEyebrow] = useState(initialArtist?.heroEyebrow ?? "");

  // Step 2 cutout & framing
  const [analyzedCutout, setAnalyzedCutout] = useState<AnalyzedHeroImage | null>(null);
  const [cutoutScale, setCutoutScale] = useState(1);
  const [cutoutOffsetY, setCutoutOffsetY] = useState(0);
  const [redRimGlow, setRedRimGlow] = useState(true);
  const [autoStripBg, setAutoStripBg] = useState(true);
  const [bgTolerance, setBgTolerance] = useState(42);
  const [normalizedCutout, setNormalizedCutout] = useState<NormalizedAssetPayload | null>(null);
  const [normalizedAvatar, setNormalizedAvatar] = useState<NormalizedAssetPayload | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Step 3 bio
  const [bio, setBio] = useState(initialArtist?.bio ?? "");
  const [teamSummary, setTeamSummary] = useState(() =>
    initialArtist ? createTeamEntryFromArtist(initialArtist).bio : "",
  );

  // Step 4 portfolio
  const [works, setWorks] = useState<DraftWorkItem[]>(() =>
    initialWorks.map((w) => ({
      id: w.id,
      title: w.title,
      style: w.style,
      previewUrl: w.imageUrl,
      existingImageUrl: w.imageUrl,
      ...(w.videoUrl ? { existingVideoUrl: w.videoUrl } : {}),
    })),
  );
  const [worksBusy, setWorksBusy] = useState(false);
  const [workUploadError, setWorkUploadError] = useState<string | null>(null);

  // Publish state
  const [startHidden, setStartHidden] = useState(
    Boolean(initialArtist?.hidden) && !initialArtist?.isFounder,
  );
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const cutoutInputRef = useRef<HTMLInputElement>(null);
  const worksInputRef = useRef<HTMLInputElement>(null);

  const computedSpecialty =
    customSpecialty.trim() || selectedTags.join(" · ") || "Tatuaje de Autor";
  const computedEyebrow =
    heroEyebrow.trim() || `${computedSpecialty.split("·")[0]?.trim() ?? "Estudio"} · Cochabamba Ink`;

  // Sync tag selection to specialty input when creating a new artist
  useEffect(() => {
    if (!isEditing && selectedTags.length > 0) {
      setCustomSpecialty(selectedTags.join(" · "));
      setFocusStat(selectedTags[0] ?? "Cochabamba Ink");
    }
  }, [selectedTags, isEditing]);

  // Re-render normalized hero + avatar whenever cutout adjustments change
  useEffect(() => {
    if (!analyzedCutout) return;
    let active = true;
    setProcessingPhoto(true);
    setPhotoError(null);

    void renderNormalizedHeroAndAvatar(analyzedCutout, {
      scale: cutoutScale,
      offsetY: cutoutOffsetY,
      redRimGlow,
      autoStripBg,
      bgTolerance,
      filename: slugifyId(name || "artista"),
    })
      .then((result) => {
        if (!active) return;
        setNormalizedCutout(result.heroCutout);
        setNormalizedAvatar(result.avatar);
      })
      .catch((err) => {
        if (!active) return;
        setPhotoError(err instanceof Error ? err.message : "No se pudo procesar la foto.");
      })
      .finally(() => {
        if (active) setProcessingPhoto(false);
      });

    return () => {
      active = false;
    };
  }, [analyzedCutout, cutoutScale, cutoutOffsetY, redRimGlow, autoStripBg, bgTolerance, name]);

  async function handleCutoutFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError(null);
    setProcessingPhoto(true);
    try {
      const analyzed = await analyzeHeroCutoutFile(file);
      setAnalyzedCutout(analyzed);
      setAutoStripBg(!analyzed.hasTransparency);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Archivo no compatible.");
      setProcessingPhoto(false);
    }
  }

  async function handleAddPortfolioFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setWorksBusy(true);
    setWorkUploadError(null);
    const artistSlug = slugifyId(name || "artista");

    try {
      const added: DraftWorkItem[] = [];
      for (const file of files) {
        const normalized = await normalizePortfolioWorkFile(file);
        const cleanTitle =
          file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[_-]+/g, " ")
            .trim()
            .slice(0, 60) || "Pieza de Estudio";
        added.push({
          id: `${artistSlug}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          style: (selectedTags[0] as TattooStyle) || "Realismo",
          previewUrl: normalized.previewUrl,
          pendingAsset: normalized,
        });
      }
      setWorks((prev) => [...prev, ...added]);
    } catch (err) {
      setWorkUploadError(err instanceof Error ? err.message : "Error procesando archivos.");
    } finally {
      setWorksBusy(false);
    }
  }

  function moveWork(index: number, delta: -1 | 1) {
    setWorks((prev) => {
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      if (item) copy.splice(nextIndex, 0, item);
      return copy;
    });
  }

  const heroPreviewSrc = normalizedCutout?.previewUrl ?? initialArtist?.heroImageUrl ?? "";
  const avatarPreviewSrc = normalizedAvatar?.previewUrl ?? initialArtist?.avatarUrl ?? "";

  const step1Valid = name.trim().length >= 2 && role.trim().length >= 3 && computedSpecialty.length >= 3;
  const step2Valid = Boolean(heroPreviewSrc && avatarPreviewSrc) && !processingPhoto;
  const step3Valid = bio.trim().length >= 20;
  const step4Valid = works.length >= 1 && works.every((w) => w.title.trim().length > 0);

  const canAdvance =
    (step === 1 && step1Valid) ||
    (step === 2 && step2Valid) ||
    (step === 3 && step3Valid) ||
    (step === 4 && step4Valid) ||
    step === 5;

  async function handleFinalPublish() {
    if (!step1Valid || !step2Valid || !step3Valid || !step4Valid || publishing) return;
    setPublishing(true);
    setPublishError(null);

    try {
      const artistId = initialArtist?.id ?? slugifyId(name);

      let finalHeroUrl = initialArtist?.heroImageUrl ?? "";
      let finalAvatarUrl = initialArtist?.avatarUrl ?? "";

      if (normalizedCutout) {
        const uploadedHero = await uploadStudioMediaFn({
          data: {
            fileBase64: normalizedCutout.fileBase64,
            filename: normalizedCutout.filename,
            contentType: normalizedCutout.contentType,
            folder: "artists",
          },
        });
        finalHeroUrl = uploadedHero.url;
      }

      if (normalizedAvatar) {
        const uploadedAvatar = await uploadStudioMediaFn({
          data: {
            fileBase64: normalizedAvatar.fileBase64,
            filename: normalizedAvatar.filename,
            contentType: normalizedAvatar.contentType,
            folder: "artists",
          },
        });
        finalAvatarUrl = uploadedAvatar.url;
      }

      const publishedWorks: TattooWork[] = [];
      for (const item of works) {
        if (item.pendingAsset) {
          const isVideo = item.pendingAsset.contentType === "video/mp4";
          const uploaded = await uploadStudioMediaFn({
            data: {
              fileBase64: item.pendingAsset.fileBase64,
              filename: item.pendingAsset.filename,
              contentType: item.pendingAsset.contentType,
              folder: isVideo ? "videos" : "works",
            },
          });

          publishedWorks.push({
            id: item.id,
            title: item.title.trim().slice(0, 80),
            style: item.style,
            imageUrl: isVideo ? (avatarPreviewSrc || finalAvatarUrl) : uploaded.url,
            ...(isVideo ? { videoUrl: uploaded.url } : {}),
          });
        } else if (item.existingImageUrl) {
          publishedWorks.push({
            id: item.id,
            title: item.title.trim().slice(0, 80),
            style: item.style,
            imageUrl: item.existingImageUrl,
            ...(item.existingVideoUrl ? { videoUrl: item.existingVideoUrl } : {}),
          });
        }
      }

      const artistRecord: ResidentArtistProfile = {
        id: artistId,
        name: name.trim().slice(0, 28),
        role: role.trim().slice(0, 58),
        heroEyebrow: computedEyebrow.slice(0, 64),
        specialty: computedSpecialty.slice(0, 96),
        experience: experience.trim().slice(0, 8) || "100%",
        experienceLabel: experienceLabel.trim().slice(0, 18) || "Años",
        experienceDesc: `Especialidad en ${computedSpecialty.split("·")[0]?.trim() ?? "Estudio"}`,
        focusStat: focusStat.trim().slice(0, 28) || "Cochabamba Ink",
        avatarUrl: finalAvatarUrl,
        heroImageUrl: finalHeroUrl,
        portfolioIds: publishedWorks.map((w) => w.id),
        bio: bio.trim().slice(0, 2400),
        ...(initialArtist?.isFounder ? { isFounder: true } : {}),
        ...(startHidden && !initialArtist?.isFounder ? { hidden: true } : {}),
      };

      await onPublish({
        artist: artistRecord,
        works: publishedWorks,
        teamBioSummary: teamSummary.trim(),
      });
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : "Error guardando en Vercel Blob. Intenta nuevamente.",
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stepper Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-gold/20 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            {isEditing ? `Editando Perfil · ${initialArtist?.name}` : "Asistente Guiado · Sin Opción a Error"}
          </p>
          <h3
            className="mt-1 text-xl font-bold text-white sm:text-2xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {isEditing ? "Actualizar Datos y Foto de Artista" : "Incorporar Nuevo Artista"}
          </h3>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="pill-nav-glass self-start rounded-full px-4 py-2 text-xs font-semibold text-foreground/80 hover:text-gold sm:self-auto"
        >
          Volver al Listado
        </button>
      </div>

      {/* Step Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {STEPS.map((s) => {
          const active = step === s.number;
          const done = step > s.number;
          return (
            <button
              key={s.number}
              type="button"
              onClick={() => {
                if (s.number < step || canAdvance) setStep(s.number);
              }}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? "border-gold bg-gold text-background"
                  : done
                    ? "border-gold/45 bg-black/60 text-gold"
                    : "border-white/15 bg-black/40 text-muted-foreground"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/25 text-[11px] font-bold">
                {done ? <Check className="h-3 w-3" /> : s.number}
              </span>
              {s.title}
            </button>
          );
        })}
      </div>

      {/* STEP 1: IDENTIDAD */}
      {step === 1 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                1. Nombre Artístico en el Hero *
              </label>
              <input
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Mateo Vargas"
                className="w-full rounded-2xl border border-white/15 bg-black/65 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Máximo 28 caracteres para que luzca imponente en móvil y PC sin desbordar.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                2. Rol en Cochabamba Ink *
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRole(preset)}
                    className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                      role === preset
                        ? "border-gold bg-gold text-background font-semibold"
                        : "border-white/15 bg-black/50 text-foreground/80 hover:border-gold/50"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={58}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-2xl border border-white/15 bg-black/65 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                3. Especialidades (elige hasta 4) *
              </label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {SPECIALTY_CHIPS.map((chip) => {
                  const selected = selectedTags.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setSelectedTags((prev) =>
                          selected
                            ? prev.filter((item) => item !== chip)
                            : [...prev, chip].slice(0, 4),
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-white/15 bg-black/50 text-foreground/80 hover:border-gold/50"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                maxLength={96}
                value={customSpecialty}
                onChange={(e) => setCustomSpecialty(e.target.value)}
                placeholder="Ej: Blackwork · Fine Line · Contraste"
                className="w-full rounded-2xl border border-white/15 bg-black/65 px-4 py-3 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
                  Cifra Hero
                </label>
                <input
                  type="text"
                  maxLength={8}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="5+ o 100%"
                  className="w-full rounded-2xl border border-white/15 bg-black/65 px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
                  Unidad
                </label>
                <input
                  type="text"
                  maxLength={18}
                  value={experienceLabel}
                  onChange={(e) => setExperienceLabel(e.target.value)}
                  placeholder="Años / Estilo"
                  className="w-full rounded-2xl border border-white/15 bg-black/65 px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
                  Destacado
                </label>
                <input
                  type="text"
                  maxLength={28}
                  value={focusStat}
                  onChange={(e) => setFocusStat(e.target.value)}
                  placeholder="Blackwork"
                  className="w-full rounded-2xl border border-white/15 bg-black/65 px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live Hero Wordmark Preview */}
          <div className="flex flex-col justify-between rounded-3xl border border-gold/30 bg-[radial-gradient(circle_at_50%_35%,oklch(0.42_0.2_25/45%)_0%,#090607_75%)] p-6 text-center lg:col-span-5">
            <div className="flex items-start justify-between">
              <span className="rounded-full border border-gold/40 bg-black/60 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-gold uppercase">
                Vista Previa Hero
              </span>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-primary">{experience || "5+"}</p>
                <p className="text-[11px] text-white">
                  {experienceLabel || "Años"} · <span className="text-gold">{focusStat}</span>
                </p>
              </div>
            </div>

            <div className="my-auto py-8">
              <p className="text-[10px] font-bold tracking-[0.22em] text-gold uppercase">
                {computedEyebrow}
              </p>
              <p
                className="hero-wordmark mt-2 break-words text-5xl text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {name.trim() || "Nombre Artista"}
              </p>
            </div>

            <p className="text-xs text-muted-foreground">
              {role} · {computedSpecialty}
            </p>
          </div>
        </div>
      )}

      {/* STEP 2: FOTO SIN FONDO */}
      {step === 2 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-gold/40 bg-black/60 p-4">
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold uppercase">
                <Sparkles className="h-4 w-4" />
                Requisito Clave: Foto del Artista SIN FONDO (PNG / WEBP transparente)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground/85">
                Para que detrás del artista sigan viéndose sus tatuajes en movimiento, sube la foto
                recortada sin fondo. El sistema ajustará automáticamente el tamaño exacto{" "}
                <strong>720×1021 px</strong> y generará el avatar circular.
              </p>
            </div>

            <input
              ref={cutoutInputRef}
              type="file"
              accept="image/png,image/webp,image/jpeg"
              onChange={handleCutoutFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => cutoutInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-gold/45 bg-black/50 p-6 text-center transition-colors hover:border-gold hover:bg-black/75"
            >
              <Upload className="h-7 w-7 text-gold" />
              <span className="text-sm font-semibold text-white">
                {heroPreviewSrc ? "Cambiar Foto sin Fondo del Artista" : "Subir Foto sin Fondo (PNG / WEBP)"}
              </span>
              <span className="text-xs text-muted-foreground">
                Recomendado: retrato de medio cuerpo mirando al frente con hombros visibles
              </span>
            </button>

            {analyzedCutout && !analyzedCutout.hasTransparency && (
              <div className="rounded-2xl border border-primary/50 bg-primary/15 p-4 text-xs text-white">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div className="space-y-2">
                    <p className="font-semibold">
                      Detectamos fondo sólido en esta foto. Activamos el recorte automático para
                      proteger el diseño.
                    </p>
                    <p className="text-foreground/80">
                      Si el recorte no queda perfecto en cabello o ropa negra, sube un PNG sin
                      fondo (puedes hacerlo gratis en remove.bg).
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-gold">
                        <input
                          type="checkbox"
                          checked={autoStripBg}
                          onChange={(e) => setAutoStripBg(e.target.checked)}
                          className="accent-gold"
                        />
                        <Wand2 className="h-3.5 w-3.5" />
                        Quitar fondo automáticamente
                      </label>
                      {autoStripBg && (
                        <label className="flex items-center gap-2 text-[11px]">
                          Sensibilidad:
                          <input
                            type="range"
                            min={15}
                            max={95}
                            value={bgTolerance}
                            onChange={(e) => setBgTolerance(Number(e.target.value))}
                            className="accent-gold"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {analyzedCutout?.hasTransparency && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Foto sin fondo detectada correctamente ({Math.round(analyzedCutout.transparentRatio * 100)}% transparencia).
              </div>
            )}

            {photoError && (
              <div className="rounded-2xl border border-primary/50 bg-primary/15 px-4 py-2.5 text-xs text-white">
                {photoError}
              </div>
            )}

            {analyzedCutout && (
              <div className="grid gap-4 rounded-2xl border border-white/10 bg-black/45 p-4 sm:grid-cols-2">
                <label className="block text-xs text-foreground/85">
                  Escala / Tamaño ({Math.round(cutoutScale * 100)}%)
                  <input
                    type="range"
                    min={0.72}
                    max={1.28}
                    step={0.02}
                    value={cutoutScale}
                    onChange={(e) => setCutoutScale(Number(e.target.value))}
                    className="mt-2 w-full accent-gold"
                  />
                </label>
                <label className="block text-xs text-foreground/85">
                  Altura Vertical ({cutoutOffsetY > 0 ? `+${cutoutOffsetY}` : cutoutOffsetY})
                  <input
                    type="range"
                    min={-35}
                    max={35}
                    step={1}
                    value={cutoutOffsetY}
                    onChange={(e) => setCutoutOffsetY(Number(e.target.value))}
                    className="mt-2 w-full accent-gold"
                  />
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gold sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={redRimGlow}
                    onChange={(e) => setRedRimGlow(e.target.checked)}
                    className="accent-gold"
                  />
                  Añadir iluminación roja sutil de estudio en el contorno
                </label>
              </div>
            )}
          </div>

          {/* Live Hero Cutout Preview */}
          <div className="flex flex-col items-center justify-between rounded-3xl border border-gold/30 bg-[radial-gradient(circle_at_50%_42%,oklch(0.46_0.21_24/52%)_0%,#090607_74%)] p-5 lg:col-span-5">
            <div className="flex w-full items-center justify-between">
              <span className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                Encuadre Normalizado (720×1021)
              </span>
              {avatarPreviewSrc && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Avatar:</span>
                  <img
                    src={avatarPreviewSrc}
                    alt="Avatar generado"
                    className="h-9 w-9 rounded-full border border-primary object-cover object-top"
                  />
                </div>
              )}
            </div>

            <div className="relative mt-3 flex h-[320px] w-full items-end justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#080506]">
              {/* Simulated background tattoo strip */}
              <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between opacity-35">
                <div className="h-28 w-20 rounded-xl border border-white/15 bg-white/5" />
                <div className="h-28 w-20 rounded-xl border border-white/15 bg-white/5" />
              </div>

              {processingPhoto ? (
                <div className="my-auto flex flex-col items-center gap-2 text-xs text-gold">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  Ajustando encuadre...
                </div>
              ) : heroPreviewSrc ? (
                <img
                  src={heroPreviewSrc}
                  alt="Vista previa Hero"
                  className="relative z-10 h-[92%] w-auto object-contain object-bottom"
                />
              ) : (
                <p className="my-auto px-6 text-center text-xs text-muted-foreground">
                  Aquí verás exactamente cómo queda el artista sobre las obras de fondo y detrás de
                  su nombre blanco.
                </p>
              )}

              <p
                className="hero-wordmark pointer-events-none absolute inset-x-0 bottom-2 z-20 text-center text-4xl text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {name.trim() || "Artista"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: BIOGRAFÍA */}
      {step === 3 && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                <span>Biografía del Artista *</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {bio.length} / 2000
                </span>
              </label>
              <textarea
                rows={8}
                maxLength={2000}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={`Ejemplo:\n\nHola, soy Mateo y trabajo Black & Grey en Cochabamba Ink.\n\nMe enfoco en piezas con lectura anatómica, alto contraste y estrictas normas de bioseguridad con materiales 100% descartables.`}
                className="w-full rounded-2xl border border-white/15 bg-black/65 p-4 text-sm leading-relaxed text-white focus:border-gold focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Separa los párrafos con una línea en blanco. La tipografía se mantendrá limpia y
                legible igual que Elvis Sossa.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-[0.14em] text-gold uppercase">
                Resumen Corto para Tarjeta del Equipo (opcional)
              </label>
              <textarea
                rows={2}
                maxLength={260}
                value={teamSummary}
                onChange={(e) => setTeamSummary(e.target.value)}
                placeholder="Si lo dejas vacío, se generará automáticamente con el primer párrafo."
                className="w-full rounded-2xl border border-white/15 bg-black/65 p-3.5 text-xs leading-relaxed text-white focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-[#0e0708] p-6 lg:col-span-5">
            <p className="text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
              Vista Previa del Perfil
            </p>
            <div className="mt-4 flex items-center gap-3">
              {avatarPreviewSrc && (
                <img
                  src={avatarPreviewSrc}
                  alt={name}
                  className="h-14 w-14 rounded-full border-2 border-primary object-cover object-top"
                />
              )}
              <div>
                <p className="text-xl font-bold text-white">{name.trim() || "Artista"}</p>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
                  {computedSpecialty}
                </p>
              </div>
            </div>
            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1 text-sm leading-relaxed text-foreground/85">
              {(bio.trim() || "Aquí aparecerá la biografía con la fuente limpia Outfit del estudio...")
                .split("\n\n")
                .map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: PORTAFOLIO */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold/30 bg-black/55 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
                Portafolio Inicial ({works.length} {works.length === 1 ? "pieza" : "piezas"})
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sube al menos 1 trabajo real del artista. Las fotos se optimizan automáticamente a
                WebP para cargar rápido en celulares.
              </p>
            </div>
            <input
              ref={worksInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,video/mp4"
              multiple
              onChange={handleAddPortfolioFiles}
              className="hidden"
            />
            <button
              type="button"
              disabled={worksBusy}
              onClick={() => worksInputRef.current?.click()}
              className="cta-gold inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase"
            >
              {worksBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              Agregar Fotos / Videos
            </button>
          </div>

          {workUploadError && (
            <div className="rounded-2xl border border-primary/50 bg-primary/15 px-4 py-2.5 text-xs text-white">
              {workUploadError}
            </div>
          )}

          {works.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-black/35 p-10 text-center text-xs text-muted-foreground">
              Aún no agregaste trabajos. Toca <strong>“Agregar Fotos / Videos”</strong> para subir
              el portafolio de {name || "este artista"}.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((work, idx) => (
                <div
                  key={work.id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-black/55 p-3"
                >
                  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#080506]">
                    {work.pendingAsset?.contentType === "video/mp4" || work.existingVideoUrl ? (
                      <video
                        src={work.existingVideoUrl ?? work.previewUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <img
                        src={work.previewUrl}
                        alt={work.title}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>

                  <input
                    type="text"
                    maxLength={70}
                    value={work.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWorks((prev) =>
                        prev.map((w, i) => (i === idx ? { ...w, title: val } : w)),
                      );
                    }}
                    placeholder="Título del tatuaje"
                    className="w-full rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs text-white focus:border-gold focus:outline-none"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={work.style}
                      onChange={(e) => {
                        const val = e.target.value as TattooStyle;
                        setWorks((prev) =>
                          prev.map((w, i) => (i === idx ? { ...w, style: val } : w)),
                        );
                      }}
                      className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/70 px-2.5 py-2 text-xs text-gold focus:border-gold focus:outline-none"
                    >
                      {PORTFOLIO_STYLE_OPTIONS.map((st) => (
                        <option key={st} value={st} className="bg-[#090607] text-white">
                          {st}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveWork(idx, -1)}
                        aria-label="Mover arriba"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === works.length - 1}
                        onClick={() => moveWork(idx, 1)}
                        aria-label="Mover abajo"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorks((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Quitar pieza"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/40 text-primary hover:bg-primary hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 5: REVISIÓN Y PUBLICACIÓN */}
      {step === 5 && (
        <div className="space-y-5">
          <div className="grid gap-5 rounded-3xl border border-gold/35 bg-black/55 p-5 sm:grid-cols-12 sm:items-center">
            <div className="flex items-center gap-4 sm:col-span-6">
              {avatarPreviewSrc && (
                <img
                  src={avatarPreviewSrc}
                  alt={name}
                  className="h-20 w-20 shrink-0 rounded-full border-2 border-primary object-cover object-top"
                />
              )}
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-gold uppercase">{role}</p>
                <h4 className="text-2xl font-bold text-white">{name}</h4>
                <p className="text-xs text-muted-foreground">{computedSpecialty}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs sm:col-span-6">
              <p className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Identidad y nombre blanco validados
              </p>
              <p className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Foto Hero normalizada (720×1021 WebP) y Avatar listos
              </p>
              <p className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Biografía limpia en fuente Outfit ({bio.trim().length} caracteres)
              </p>
              <p className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Portafolio listo con {works.length} {works.length === 1 ? "pieza" : "piezas"}
              </p>
            </div>
          </div>

          {!initialArtist?.isFounder && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/15 bg-black/45 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                {startHidden ? (
                  <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                ) : (
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                )}
                <div>
                  <p className="text-xs font-bold text-white">
                    {startHidden ? "Guardar Oculto por Ahora" : "Visible al Público Inmediatamente"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Puedes dejar el perfil apagado y activarlo más adelante cuando decidas sin
                    perder datos ni fotos.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStartHidden((v) => !v)}
                className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-bold tracking-[0.12em] uppercase transition-colors ${
                  startHidden
                    ? "border-gold/50 bg-black/70 text-gold hover:bg-gold hover:text-background"
                    : "border-emerald-500/45 bg-emerald-950/40 text-emerald-200 hover:border-gold"
                }`}
              >
                {startHidden ? "Cambiar a Visible" : "Ocultar al Guardar"}
              </button>
            </div>
          )}

          {publishError && (
            <div className="rounded-2xl border border-primary/60 bg-primary/20 px-4 py-3 text-xs font-medium text-white">
              {publishError}
            </div>
          )}
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={() => (step > 1 ? setStep((s) => s - 1) : onCancel())}
          className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-foreground uppercase hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 1 ? "Cancelar" : "Paso Anterior"}
        </button>

        {step < 5 ? (
          <button
            type="button"
            disabled={!canAdvance}
            onClick={() => setStep((s) => s + 1)}
            className="cta-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold tracking-[0.14em] uppercase disabled:opacity-40"
          >
            Siguiente Paso
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={publishing}
            onClick={handleFinalPublish}
            className="cta-gold inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold tracking-[0.16em] uppercase disabled:opacity-50"
          >
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {publishing ? "Publicando en la Web..." : isEditing ? "Guardar Cambios en Vivo" : "Publicar Artista en la Web"}
          </button>
        )}
      </div>
    </div>
  );
}
