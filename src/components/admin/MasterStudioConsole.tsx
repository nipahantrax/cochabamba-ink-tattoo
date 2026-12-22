/**
 * Master Studio Console for Elvis Sossa.
 *
 * Full-featured, zero-error studio CMS overlay allowing Elvis to add new
 * artists step-by-step, edit bios/photos, and add, replace, reorder, or delete
 * portfolio works globally via Vercel Blob without altering site styling.
 */
import { useRef, useState, type ChangeEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  createTeamEntryFromArtist,
  hydrateStudioCmsState,
  PORTFOLIO_STYLE_OPTIONS,
} from "@/data/studio-cms-defaults";
import { normalizePortfolioWorkFile } from "@/lib/image-processor";
import {
  logoutMasterAccountFn,
  resetStudioCmsStateFn,
  saveStudioCmsStateFn,
  uploadStudioMediaFn,
} from "@/lib/master-cms";
import { NewArtistWizard } from "@/components/admin/NewArtistWizard";
import type {
  ResidentArtistProfile,
  StudioCmsState,
  TattooStyle,
  TattooWork,
} from "@/types/studio";

interface MasterStudioConsoleProps {
  open: boolean;
  cmsState: StudioCmsState;
  activeArtistIndex: number;
  onClose: () => void;
  onSelectArtistIndex: (idx: number) => void;
  onStateUpdated: (nextState: StudioCmsState) => void;
  onLoggedOut: () => void;
}

type ConsoleTab = "artists" | "portfolios" | "wizard";

export function MasterStudioConsole({
  open,
  cmsState,
  activeArtistIndex,
  onClose,
  onSelectArtistIndex,
  onStateUpdated,
  onLoggedOut,
}: MasterStudioConsoleProps) {
  const [tab, setTab] = useState<ConsoleTab>("artists");
  const [editingArtist, setEditingArtist] = useState<ResidentArtistProfile | null>(null);
  const [selectedPortfolioArtistId, setSelectedPortfolioArtistId] = useState<string>(
    () => cmsState.artists[activeArtistIndex]?.id ?? cmsState.artists[0]?.id ?? "elvis",
  );
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmDeleteArtistId, setConfirmDeleteArtistId] = useState<string | null>(null);
  const [confirmDeleteWorkId, setConfirmDeleteWorkId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const addWorkInputRef = useRef<HTMLInputElement>(null);
  const replaceWorkInputRef = useRef<HTMLInputElement>(null);
  const replacingWorkIdRef = useRef<string | null>(null);

  if (!open) return null;

  const selectedArtist =
    cmsState.artists.find((a) => a.id === selectedPortfolioArtistId) ?? cmsState.artists[0]!;
  const selectedArtistWorks = selectedArtist.portfolioIds
    .map((id) => cmsState.works.find((w) => w.id === id))
    .filter((w): w is TattooWork => Boolean(w));

  function showOk(text: string) {
    setToast({ kind: "ok", text });
  }

  function showErr(err: unknown) {
    setToast({
      kind: "error",
      text: err instanceof Error ? err.message : "No se pudo guardar el cambio.",
    });
  }

  async function persistState(nextDraft: StudioCmsState, message: string) {
    setBusyMessage(message);
    try {
      const hydrated = hydrateStudioCmsState({
        ...nextDraft,
        updatedAt: new Date().toISOString(),
      });
      const saved = await saveStudioCmsStateFn({ data: hydrated });
      onStateUpdated(saved);
      showOk("Cambios publicados en la página en vivo.");
      return saved;
    } catch (err) {
      showErr(err);
      throw err;
    } finally {
      setBusyMessage(null);
    }
  }

  async function handleWizardPublish(payload: {
    artist: ResidentArtistProfile;
    works: TattooWork[];
    teamBioSummary: string;
  }) {
    const otherWorks = cmsState.works.filter(
      (w) => !payload.artist.portfolioIds.includes(w.id) &&
        !(editingArtist?.portfolioIds.includes(w.id) ?? false),
    );
    const nextWorks = [...otherWorks, ...payload.works];

    const exists = cmsState.artists.some((a) => a.id === payload.artist.id);
    const nextArtists = exists
      ? cmsState.artists.map((a) => (a.id === payload.artist.id ? payload.artist : a))
      : [...cmsState.artists, payload.artist];

    const nextTeam = nextArtists.map((artist) => {
      if (artist.id === payload.artist.id) {
        return createTeamEntryFromArtist(artist, payload.teamBioSummary);
      }
      const prevTeam = cmsState.team.find(
        (t) => t.name.toLowerCase() === artist.name.toLowerCase(),
      );
      return createTeamEntryFromArtist(artist, prevTeam?.bio);
    });

    const saved = await persistState(
      {
        version: 1,
        updatedAt: new Date().toISOString(),
        artists: nextArtists,
        works: nextWorks,
        team: nextTeam,
      },
      editingArtist ? "Guardando perfil actualizado..." : "Publicando nuevo artista...",
    );

    const newIndex = saved.artists.findIndex((a) => a.id === payload.artist.id);
    if (newIndex >= 0) onSelectArtistIndex(newIndex);
    setSelectedPortfolioArtistId(payload.artist.id);
    setEditingArtist(null);
    setTab("artists");
  }

  async function handleMoveArtist(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (index === 0 || target <= 0 || target >= cmsState.artists.length) return;
    const copy = [...cmsState.artists];
    const [moved] = copy.splice(index, 1);
    if (moved) copy.splice(target, 0, moved);
    await persistState({ ...cmsState, artists: copy }, "Actualizando orden del equipo...");
  }

  async function handleDeleteArtist(artistId: string) {
    if (artistId === "elvis") return;
    const victim = cmsState.artists.find((a) => a.id === artistId);
    if (!victim) return;

    const nextArtists = cmsState.artists.filter((a) => a.id !== artistId);
    const victimIds = new Set(victim.portfolioIds);
    const nextWorks = cmsState.works.filter((w) => !victimIds.has(w.id));

    await persistState(
      {
        ...cmsState,
        artists: nextArtists,
        works: nextWorks,
      },
      `Eliminando perfil de ${victim.name}...`,
    );

    setConfirmDeleteArtistId(null);
    onSelectArtistIndex(0);
    setSelectedPortfolioArtistId("elvis");
  }

  async function handleToggleArtistVisibility(artist: ResidentArtistProfile) {
    if (artist.isFounder) return;
    const willHide = !artist.hidden;
    const nextArtists: ResidentArtistProfile[] = cmsState.artists.map((a) => {
      if (a.id !== artist.id) return a;
      if (willHide) return { ...a, hidden: true };
      const { hidden: _removed, ...rest } = a;
      return rest;
    });

    await persistState(
      { ...cmsState, artists: nextArtists },
      willHide ? `Ocultando perfil de ${artist.name}...` : `Activando perfil de ${artist.name}...`,
    );
    if (willHide) {
      onSelectArtistIndex(0);
    }
  }

  async function handleAddPortfolioWorks(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setBusyMessage(`Subiendo ${files.length} ${files.length === 1 ? "archivo" : "archivos"}...`);
    try {
      const uploadedWorks: TattooWork[] = [];
      for (const file of files) {
        const normalized = await normalizePortfolioWorkFile(file);
        const isVideo = normalized.contentType === "video/mp4";
        const uploaded = await uploadStudioMediaFn({
          data: {
            fileBase64: normalized.fileBase64,
            filename: normalized.filename,
            contentType: normalized.contentType,
            folder: isVideo ? "videos" : "works",
          },
        });
        const title =
          file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[_-]+/g, " ")
            .trim()
            .slice(0, 60) || "Pieza de Estudio";
        uploadedWorks.push({
          id: `${selectedArtist.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          style: "Realismo",
          imageUrl: isVideo ? selectedArtist.avatarUrl : uploaded.url,
          ...(isVideo ? { videoUrl: uploaded.url } : {}),
        });
      }

      const nextWorks = [...uploadedWorks, ...cmsState.works];
      const nextArtists = cmsState.artists.map((a) =>
        a.id === selectedArtist.id
          ? { ...a, portfolioIds: [...uploadedWorks.map((w) => w.id), ...a.portfolioIds] }
          : a,
      );

      await persistState(
        { ...cmsState, artists: nextArtists, works: nextWorks },
        "Actualizando portafolio en vivo...",
      );
    } catch (err) {
      showErr(err);
      setBusyMessage(null);
    }
  }

  async function handleReplaceWorkMedia(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const targetWorkId = replacingWorkIdRef.current;
    e.target.value = "";
    replacingWorkIdRef.current = null;
    if (!file || !targetWorkId) return;

    setBusyMessage("Reemplazando imagen en Vercel Blob...");
    try {
      const normalized = await normalizePortfolioWorkFile(file);
      const isVideo = normalized.contentType === "video/mp4";
      const uploaded = await uploadStudioMediaFn({
        data: {
          fileBase64: normalized.fileBase64,
          filename: normalized.filename,
          contentType: normalized.contentType,
          folder: isVideo ? "videos" : "works",
        },
      });

      const nextWorks: TattooWork[] = cmsState.works.map((w) => {
        if (w.id !== targetWorkId) return w;
        const { videoUrl: _prevVideo, ...rest } = w;
        return {
          ...rest,
          imageUrl: isVideo ? selectedArtist.avatarUrl : uploaded.url,
          ...(isVideo ? { videoUrl: uploaded.url } : {}),
        };
      });

      await persistState({ ...cmsState, works: nextWorks }, "Guardando reemplazo...");
    } catch (err) {
      showErr(err);
      setBusyMessage(null);
    }
  }

  async function handleUpdateWorkMeta(workId: string, title: string, style: TattooStyle) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const nextWorks = cmsState.works.map((w) =>
      w.id === workId ? { ...w, title: trimmed.slice(0, 80), style } : w,
    );
    await persistState({ ...cmsState, works: nextWorks }, "Actualizando detalles de la pieza...");
  }

  async function handleMoveWorkOrder(workIndex: number, delta: -1 | 1) {
    const nextIdx = workIndex + delta;
    const ids = [...selectedArtist.portfolioIds];
    if (nextIdx < 0 || nextIdx >= ids.length) return;
    const [moved] = ids.splice(workIndex, 1);
    if (moved) ids.splice(nextIdx, 0, moved);

    const nextArtists = cmsState.artists.map((a) =>
      a.id === selectedArtist.id ? { ...a, portfolioIds: ids } : a,
    );
    await persistState({ ...cmsState, artists: nextArtists }, "Reordenando portafolio...");
  }

  async function handleDeleteWork(workId: string) {
    const nextArtists = cmsState.artists.map((a) =>
      a.id === selectedArtist.id
        ? { ...a, portfolioIds: a.portfolioIds.filter((id) => id !== workId) }
        : a,
    );
    const nextWorks = cmsState.works.filter((w) => w.id !== workId);
    setConfirmDeleteWorkId(null);
    await persistState({ ...cmsState, artists: nextArtists, works: nextWorks }, "Eliminando pieza...");
  }

  async function handleResetDefaults() {
    setBusyMessage("Restaurando catálogo base del estudio...");
    try {
      const defaults = await resetStudioCmsStateFn();
      onStateUpdated(defaults);
      setConfirmReset(false);
      onSelectArtistIndex(0);
      setSelectedPortfolioArtistId("elvis");
      showOk("Catálogo restaurado a su versión base original.");
    } catch (err) {
      showErr(err);
    } finally {
      setBusyMessage(null);
    }
  }

  async function handleLogout() {
    await logoutMasterAccountFn();
    onLoggedOut();
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Consola Maestra de Cochabamba Ink"
      className="fixed inset-0 z-50 flex flex-col bg-[#080506]/98 text-foreground backdrop-blur-xl"
    >
      {/* Hidden input for 1-click work image replacement */}
      <input
        ref={replaceWorkInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,video/mp4"
        onChange={handleReplaceWorkMedia}
        className="hidden"
      />

      {/* Top Studio Bar */}
      <header className="border-b border-gold/25 bg-[#0e0708]/95 px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-black text-gold">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] text-gold uppercase">
                Cuenta Maestra · Diseño Protegido
              </p>
              <h2
                className="text-base font-bold text-white sm:text-lg"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Panel de Elvis Sossa
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="pill-nav-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-gold hover:text-gold"
            >
              Ver Web Pública
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="pill-nav-glass inline-flex items-center gap-1.5 rounded-full border-primary/40 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar consola"
              className="pill-nav-glass flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-[1400px] space-y-6">
          {/* Status Toast or Busy Banner */}
          {busyMessage && (
            <div className="flex items-center gap-3 rounded-2xl border border-gold/45 bg-black/75 px-4 py-3 text-xs font-semibold text-gold">
              <Loader2 className="h-4 w-4 animate-spin" />
              {busyMessage}
            </div>
          )}

          {toast && !busyMessage && (
            <div
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
                toast.kind === "ok"
                  ? "border-emerald-500/45 bg-emerald-950/40 text-emerald-200"
                  : "border-primary/60 bg-primary/20 text-white"
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs underline opacity-80 hover:opacity-100"
              >
                Ocultar
              </button>
            </div>
          )}

          {/* Navigation Tabs (hidden inside wizard) */}
          {tab !== "wizard" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab("artists")}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase transition-all ${
                    tab === "artists"
                      ? "bg-primary text-white shadow-[0_0_20px_oklch(0.55_0.24_25/40%)]"
                      : "pill-nav-glass text-foreground/80 hover:text-gold"
                  }`}
                >
                  Artistas ({cmsState.artists.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("portfolios")}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase transition-all ${
                    tab === "portfolios"
                      ? "bg-primary text-white shadow-[0_0_20px_oklch(0.55_0.24_25/40%)]"
                      : "pill-nav-glass text-foreground/80 hover:text-gold"
                  }`}
                >
                  Portafolios ({cmsState.works.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="pill-nav-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-semibold text-muted-foreground hover:text-gold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restaurar Base
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-full border border-primary/50 bg-primary/15 px-3 py-1.5 text-xs">
                    <span className="text-white">¿Restaurar todo al original?</span>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white"
                    >
                      Sí, restaurar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 text-[11px] text-foreground/80"
                    >
                      No
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setEditingArtist(null);
                    setTab("wizard");
                  }}
                  className="cta-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase"
                >
                  <UserPlus className="h-4 w-4" />
                  Nuevo Artista (Paso a Paso)
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: ARTISTS MANAGEMENT */}
          {tab === "artists" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cmsState.artists.map((artist, idx) => {
                const count = artist.portfolioIds.length;
                const deleting = confirmDeleteArtistId === artist.id;
                const isHidden = Boolean(artist.hidden) && !artist.isFounder;

                return (
                  <div
                    key={artist.id}
                    className={`tattoo-flank-card border-gold-luxe flex flex-col justify-between rounded-3xl p-5 transition-opacity ${
                      isHidden ? "border-white/15 bg-black/50 opacity-75" : ""
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] uppercase ${
                            isHidden
                              ? "border-amber-500/40 bg-amber-950/40 text-amber-200"
                              : "border-emerald-500/40 bg-emerald-950/35 text-emerald-300"
                          }`}
                        >
                          {isHidden ? (
                            <>
                              <EyeOff className="h-3 w-3" />
                              Oculto · Pausado
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" />
                              Visible en la Web
                            </>
                          )}
                        </span>

                        {!artist.isFounder && (
                          <button
                            type="button"
                            onClick={() => void handleToggleArtistVisibility(artist)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.12em] uppercase transition-colors ${
                              isHidden
                                ? "border-emerald-500/50 bg-emerald-950/45 text-emerald-200 hover:bg-emerald-500 hover:text-black"
                                : "border-white/20 bg-black/60 text-foreground/80 hover:border-gold hover:text-gold"
                            }`}
                          >
                            {isHidden ? (
                              <>
                                <Eye className="h-3 w-3" />
                                Activar
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" />
                                Ocultar
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={artist.avatarUrl}
                            alt={artist.name}
                            className="h-14 w-14 shrink-0 rounded-full border-2 border-primary bg-black object-cover object-top"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[10px] font-bold tracking-[0.18em] text-gold uppercase">
                              {artist.isFounder ? "Fundador Protegido" : artist.role}
                            </p>
                            <h3 className="truncate text-lg font-bold text-white">{artist.name}</h3>
                            <p className="truncate text-xs text-muted-foreground">{count} obras</p>
                          </div>
                        </div>

                        {!artist.isFounder && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx <= 1}
                              onClick={() => handleMoveArtist(idx, -1)}
                              aria-label="Mover antes en carrusel"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-25"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === cmsState.artists.length - 1}
                              onClick={() => handleMoveArtist(idx, 1)}
                              aria-label="Mover después en carrusel"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-25"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-foreground/80">
                        {artist.bio}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArtist(artist);
                          setTab("wizard");
                        }}
                        className="pill-nav-glass inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold text-white hover:border-gold hover:text-gold"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar Perfil
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPortfolioArtistId(artist.id);
                          setTab("portfolios");
                        }}
                        className="pill-nav-glass inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border-gold/40 px-3.5 py-2 text-[11px] font-semibold text-gold hover:bg-gold hover:text-background"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        Portafolio
                      </button>

                      {artist.isFounder ? (
                        <span
                          title="El fundador no se puede eliminar"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 text-gold/70"
                        >
                          <Shield className="h-3.5 w-3.5" />
                        </span>
                      ) : deleting ? (
                        <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-primary/60 bg-primary/15 px-3 py-2 text-[11px]">
                          <span className="text-white">¿Eliminar artista?</span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteArtist(artist.id)}
                              className="rounded-full bg-primary px-3 py-1 font-bold text-white"
                            >
                              Borrar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteArtistId(null)}
                              className="px-2 text-foreground/80"
                            >
                              No
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteArtistId(artist.id)}
                          aria-label={`Eliminar a ${artist.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/40 text-primary hover:bg-primary hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Add New Artist Card */}
              <button
                type="button"
                onClick={() => {
                  setEditingArtist(null);
                  setTab("wizard");
                }}
                className="flex min-h-[210px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-gold/40 bg-black/35 p-6 text-center transition-colors hover:border-gold hover:bg-black/60"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-black text-gold">
                  <Plus className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">Agregar Nuevo Artista</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Guía paso a paso: foto sin fondo, bio y portafolio inicial
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* TAB 2: PORTFOLIOS MANAGER */}
          {tab === "portfolios" && (
            <div className="space-y-6">
              {/* Artist Selector + Upload Bar */}
              <div className="flex flex-col justify-between gap-4 rounded-3xl border border-gold/25 bg-black/50 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                  {cmsState.artists.map((artist) => {
                    const active = artist.id === selectedArtist.id;
                    return (
                      <button
                        key={artist.id}
                        type="button"
                        onClick={() => setSelectedPortfolioArtistId(artist.id)}
                        className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? "border-gold bg-gold text-background"
                            : "border-white/15 bg-black/60 text-foreground/85 hover:border-gold/50"
                        }`}
                      >
                        <img
                          src={artist.avatarUrl}
                          alt={artist.name}
                          className="h-5 w-5 rounded-full object-cover object-top"
                        />
                        {artist.name} ({artist.portfolioIds.length})
                        {artist.hidden ? " · Oculto" : ""}
                      </button>
                    );
                  })}
                </div>

                <input
                  ref={addWorkInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,video/mp4"
                  multiple
                  onChange={handleAddPortfolioWorks}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={Boolean(busyMessage)}
                  onClick={() => addWorkInputRef.current?.click()}
                  className="cta-gold inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase"
                >
                  <ImagePlus className="h-4 w-4" />
                  Añadir Fotos / Videos
                </button>
              </div>

              {/* Works Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {selectedArtistWorks.map((work, idx) => (
                  <PortfolioItemEditorCard
                    key={work.id}
                    work={work}
                    index={idx}
                    total={selectedArtistWorks.length}
                    confirmingDelete={confirmDeleteWorkId === work.id}
                    onRequestReplace={() => {
                      replacingWorkIdRef.current = work.id;
                      replaceWorkInputRef.current?.click();
                    }}
                    onSaveMeta={(title, style) => handleUpdateWorkMeta(work.id, title, style)}
                    onMove={(delta) => handleMoveWorkOrder(idx, delta)}
                    onAskDelete={() => setConfirmDeleteWorkId(work.id)}
                    onCancelDelete={() => setConfirmDeleteWorkId(null)}
                    onConfirmDelete={() => handleDeleteWork(work.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: STEP-BY-STEP WIZARD */}
          {tab === "wizard" && (
            <div className="rounded-3xl border border-gold/25 bg-[#0f0809]/90 p-5 sm:p-8">
              <NewArtistWizard
                initialArtist={editingArtist}
                initialWorks={
                  editingArtist
                    ? editingArtist.portfolioIds
                        .map((id) => cmsState.works.find((w) => w.id === id))
                        .filter((w): w is TattooWork => Boolean(w))
                    : []
                }
                onCancel={() => {
                  setEditingArtist(null);
                  setTab("artists");
                }}
                onPublish={handleWizardPublish}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PortfolioItemEditorCard({
  work,
  index,
  total,
  confirmingDelete,
  onRequestReplace,
  onSaveMeta,
  onMove,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  work: TattooWork;
  index: number;
  total: number;
  confirmingDelete: boolean;
  onRequestReplace: () => void;
  onSaveMeta: (title: string, style: TattooStyle) => Promise<void>;
  onMove: (delta: -1 | 1) => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  const [title, setTitle] = useState(work.title);
  const [style, setStyle] = useState<TattooStyle>(work.style);
  const dirty = title.trim() !== work.title || style !== work.style;

  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/15 bg-black/55 p-3">
      <div>
        <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl bg-[#080506]">
          {work.videoUrl ? (
            <video
              src={work.videoUrl}
              poster={work.imageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <img src={work.imageUrl} alt={work.title} className="h-full w-full object-contain" />
          )}

          <button
            type="button"
            onClick={onRequestReplace}
            className="pill-nav-glass absolute right-2 bottom-2 inline-flex items-center gap-1.5 rounded-full border-gold/50 px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-gold uppercase hover:bg-gold hover:text-background"
          >
            <RefreshCw className="h-3 w-3" />
            Reemplazar
          </button>
        </div>

        <div className="mt-3 space-y-2">
          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-black/75 px-3 py-2 text-xs text-white focus:border-gold focus:outline-none"
          />

          <div className="flex items-center gap-2">
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as TattooStyle)}
              className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/75 px-2.5 py-2 text-xs text-gold focus:border-gold focus:outline-none"
            >
              {PORTFOLIO_STYLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#090607] text-white">
                  {opt}
                </option>
              ))}
            </select>

            {dirty && (
              <button
                type="button"
                onClick={() => void onSaveMeta(title, style)}
                title="Guardar título y estilo"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold text-background"
              >
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {confirmingDelete ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/60 bg-primary/15 px-3 py-2 text-[11px]">
          <span className="text-white">¿Borrar?</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onConfirmDelete}
              className="rounded-full bg-primary px-3 py-1 font-bold text-white"
            >
              Sí
            </button>
            <button type="button" onClick={onCancelDelete} className="px-2 text-foreground/80">
              No
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-1 border-t border-white/10 pt-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(-1)}
              aria-label="Mover antes"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={() => onMove(1)}
              aria-label="Mover después"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-foreground/80 hover:text-gold disabled:opacity-25"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onAskDelete}
            aria-label={`Borrar ${work.title}`}
            className="inline-flex items-center gap-1 rounded-lg border border-primary/40 px-2.5 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Borrar
          </button>
        </div>
      )}
    </div>
  );
}
