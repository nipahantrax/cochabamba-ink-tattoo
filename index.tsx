import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/HeroSection";
import { StudioSections } from "@/components/StudioSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jimmy Tattoo — Arte Permanente & Tatuajes Personalizados" },
      {
        name: "description",
        content: "Tatuajes únicos hechos para durar. Portafolio real de Jimmy Tattoo con más de 10 años de experiencia. Reserva tu cita por WhatsApp +591 77910771.",
      },
      { property: "og:title", content: "Jimmy Tattoo — Arte Permanente & Tatuajes Personalizados" },
      {
        property: "og:description",
        content: "Tatuajes únicos hechos para durar. Realismo, blackwork y diseños personalizados. Reserva por WhatsApp +591 77910771.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroSection />
      <StudioSections />
    </main>
  );
}
