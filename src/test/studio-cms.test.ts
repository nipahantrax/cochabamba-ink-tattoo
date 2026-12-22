import { describe, expect, it } from "vitest";
import {
  buildDefaultStudioCmsState,
  hydrateStudioCmsState,
} from "@/data/studio-cms-defaults";

describe("Studio CMS hydration & design safety", () => {
  it("falls back to factory defaults when Blob state is empty or missing", () => {
    const defaults = buildDefaultStudioCmsState();
    const hydrated = hydrateStudioCmsState(null);

    expect(hydrated.artists.length).toBe(defaults.artists.length);
    expect(hydrated.artists[0]?.id).toBe("elvis");
    expect(hydrated.artists[0]?.isFounder).toBe(true);
    expect(hydrated.works.length).toBe(defaults.works.length);
  });

  it("preserves Founder Elvis Sossa even if omitted and keeps team entries synchronized", () => {
    const defaults = buildDefaultStudioCmsState();
    const resident = defaults.artists.find((a) => a.id === "manalii")!;
    const hydrated = hydrateStudioCmsState({
      version: 1,
      updatedAt: "2026-12-22T00:00:00.000Z",
      artists: [
        {
          ...resident,
          id: "mateo",
          name: "Mateo Vargas",
          heroImageUrl: "https://example.public.blob.vercel-storage.com/mateo-cutout.webp",
          avatarUrl: "https://example.public.blob.vercel-storage.com/mateo-avatar.webp",
          portfolioIds: ["mateo-work-1"],
        },
      ],
      works: [
        {
          id: "mateo-work-1",
          title: "Manga Blackwork Geométrica",
          style: "Blackwork",
          imageUrl: "https://example.public.blob.vercel-storage.com/mateo-work-1.webp",
        },
      ],
    });

    expect(hydrated.artists[0]?.id).toBe("elvis");
    expect(hydrated.artists[0]?.isFounder).toBe(true);
    expect(hydrated.artists[1]?.name).toBe("Mateo Vargas");
    expect(hydrated.team.some((t) => t.name === "Mateo Vargas")).toBe(true);
  });

  it("supports hiding resident profiles while never allowing Founder Elvis Sossa to be hidden", () => {
    const defaults = buildDefaultStudioCmsState();
    const hydrated = hydrateStudioCmsState({
      ...defaults,
      artists: defaults.artists.map((a) => ({ ...a, hidden: true })),
    });

    const elvis = hydrated.artists.find((a) => a.id === "elvis");
    const manalii = hydrated.artists.find((a) => a.id === "manalii");
    expect(elvis?.hidden).toBeUndefined();
    expect(manalii?.hidden).toBe(true);
  });
});
