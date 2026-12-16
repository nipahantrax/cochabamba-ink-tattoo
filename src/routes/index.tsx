/**
 * Root landing route ("/") for Cochabamba Ink Tattoo Studio.
 *
 * Lifts `activeArtistIndex` so the Hero artist carousel and the synchronized
 * profile, 3D coverflow gallery, and portfolio sections below stay in lockstep.
 */
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/hero/HeroSection";
import { StudioSections } from "@/components/sections/StudioSections";
import { CAROUSEL_ARTISTS } from "@/data/elvis-sossa";

export const Route = createFileRoute("/")({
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
  const [activeArtistIndex, setActiveArtistIndex] = useState(0);

  function prevArtist() {
    setActiveArtistIndex((i) => (i - 1 + CAROUSEL_ARTISTS.length) % CAROUSEL_ARTISTS.length);
  }

  function nextArtist() {
    setActiveArtistIndex((i) => (i + 1) % CAROUSEL_ARTISTS.length);
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <HeroSection
        activeArtistIndex={activeArtistIndex}
        onPrevArtist={prevArtist}
        onNextArtist={nextArtist}
        onSelectArtist={setActiveArtistIndex}
      />
      <StudioSections
        activeArtistIndex={activeArtistIndex}
        onPrevArtist={prevArtist}
        onNextArtist={nextArtist}
        onSelectArtist={setActiveArtistIndex}
      />
    </main>
  );
}
