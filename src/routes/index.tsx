/**
 * Root landing route ("/") for Cochabamba Ink Tattoo Studio.
 *
 * Loads persisted dynamic studio state from Vercel Blob in the SSR route loader,
 * synchronizes the Hero carousel with studio sections, and provides Elvis Sossa's
 * protected Master Studio Console without altering the public design.
 */
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { HeroSection } from "@/components/hero/HeroSection";
import { StudioSections } from "@/components/sections/StudioSections";
import { MasterLoginModal } from "@/components/admin/MasterLoginModal";
import { MasterStudioConsole } from "@/components/admin/MasterStudioConsole";
import {
  buildDefaultStudioCmsState,
  createTeamEntryFromArtist,
} from "@/data/studio-cms-defaults";
import { fetchStudioCmsStateFn, getMasterSessionFn } from "@/lib/master-cms";
import type { StudioCmsState } from "@/types/studio";

export const Route = createFileRoute("/")({
  loader: async () => await fetchStudioCmsStateFn(),
  head: () => ({
    meta: [
      { title: "Cochabamba Ink Tattoo Studio — Elvis Sossa | Master Tattoo Artist" },
      {
        name: "description",
        content:
          "Cochabamba Ink Tattoo Studio liderado por Elvis Sossa. 16+ años de experiencia, 44+ convenciones internacionales, premios y jurado. Calle Baptista #S0111, Cochabamba · WhatsApp +591 65635872.",
      },
      { property: "og:title", content: "Cochabamba Ink Tattoo Studio — Elvis Sossa" },
      {
        property: "og:description",
        content:
          "Estudio de tatuajes de élite en Cochabamba, Bolivia. Realismo, Neotradicional, New School, Japonés y Fine Line. Reserva por WhatsApp +591 65635872.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const loaderState = Route.useLoaderData();
  const [cmsState, setCmsState] = useState<StudioCmsState>(
    () => loaderState ?? buildDefaultStudioCmsState(),
  );
  const [activeArtistIndex, setActiveArtistIndex] = useState(0);
  const [masterAuthenticated, setMasterAuthenticated] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);

  const visibleArtists = cmsState.artists.filter((a) => !a.hidden || a.isFounder);
  const artists = visibleArtists.length > 0 ? visibleArtists : cmsState.artists;
  const visibleTeam = artists.map((artist) => {
    const teamMatch = cmsState.team.find(
      (t) => t.name.toLowerCase() === artist.name.toLowerCase(),
    );
    return createTeamEntryFromArtist(artist, teamMatch?.bio);
  });
  const safeArtistIndex = Math.min(activeArtistIndex, Math.max(0, artists.length - 1));

  useEffect(() => {
    void getMasterSessionFn()
      .then((status) => {
        setMasterAuthenticated(status.authenticated);
        const params = new URLSearchParams(window.location.search);
        if (params.has("maestro") || window.location.hash === "#maestro") {
          if (status.authenticated) setConsoleOpen(true);
          else setLoginModalOpen(true);
        }
      })
      .catch(() => {
        // Ignore session check failure on offline/static tests
      });
  }, []);

  function prevArtist() {
    setActiveArtistIndex((i) => (i - 1 + artists.length) % artists.length);
  }

  function nextArtist() {
    setActiveArtistIndex((i) => (i + 1) % artists.length);
  }

  function handleOpenMasterAccess() {
    if (masterAuthenticated) {
      setConsoleOpen(true);
    } else {
      setLoginModalOpen(true);
    }
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <HeroSection
        activeArtistIndex={safeArtistIndex}
        artists={artists}
        works={cmsState.works}
        onPrevArtist={prevArtist}
        onNextArtist={nextArtist}
        onSelectArtist={setActiveArtistIndex}
      />
      <StudioSections
        activeArtistIndex={safeArtistIndex}
        artists={artists}
        works={cmsState.works}
        team={visibleTeam}
        onPrevArtist={prevArtist}
        onNextArtist={nextArtist}
        onSelectArtist={setActiveArtistIndex}
        onOpenMasterAccess={handleOpenMasterAccess}
      />

      {masterAuthenticated && !consoleOpen && (
        <button
          type="button"
          onClick={() => setConsoleOpen(true)}
          className="cta-gold fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold tracking-[0.14em] uppercase shadow-2xl"
        >
          <Crown className="h-4 w-4" />
          Panel Maestro
        </button>
      )}

      <MasterLoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={() => {
          setMasterAuthenticated(true);
          setLoginModalOpen(false);
          setConsoleOpen(true);
        }}
      />

      <MasterStudioConsole
        open={consoleOpen}
        cmsState={cmsState}
        activeArtistIndex={safeArtistIndex}
        onClose={() => setConsoleOpen(false)}
        onSelectArtistIndex={setActiveArtistIndex}
        onStateUpdated={setCmsState}
        onLoggedOut={() => {
          setMasterAuthenticated(false);
          setConsoleOpen(false);
        }}
      />
    </main>
  );
}
