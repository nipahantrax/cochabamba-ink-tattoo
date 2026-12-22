/**
 * Client-safe TanStack Start Server Function entrypoints for Cochabamba Ink CMS.
 *
 * All server-only dependencies (`@vercel/blob`, `@tanstack/react-start/server`)
 * are dynamically imported inside `.handler()` so client bundles stay clean.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  buildDefaultStudioCmsState,
  PORTFOLIO_STYLE_OPTIONS,
} from "@/data/studio-cms-defaults";
import type { MasterSessionStatus, StudioCmsState } from "@/types/studio";

const workSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().min(1).max(80),
  style: z.enum(PORTFOLIO_STYLE_OPTIONS as [string, ...string[]]),
  imageUrl: z.string().min(1).max(1200),
  videoUrl: z.string().max(1200).optional(),
});

const artistSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().min(1).max(28),
  role: z.string().min(1).max(58),
  heroEyebrow: z.string().min(1).max(64),
  specialty: z.string().min(1).max(96),
  experience: z.string().min(1).max(8),
  experienceLabel: z.string().max(18).optional(),
  experienceDesc: z.string().max(96).optional(),
  focusStat: z.string().min(1).max(28),
  avatarUrl: z.string().min(1).max(1200),
  heroImageUrl: z.string().min(1).max(1200),
  portfolioIds: z.array(z.string().min(1)).max(80),
  bio: z.string().min(1).max(2400),
  isFounder: z.boolean().optional(),
  hidden: z.boolean().optional(),
});

const teamSchema = z.object({
  name: z.string().min(1).max(40),
  role: z.string().min(1).max(64),
  specialty: z.string().min(1).max(96),
  bio: z.string().min(1).max(400),
  featured: z.boolean().optional(),
});

const cmsStateInputSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  artists: z.array(artistSchema).min(1).max(30),
  works: z.array(workSchema).max(250),
  team: z.array(teamSchema).max(30).optional().default([]),
});

const uploadMediaInputSchema = z.object({
  fileBase64: z.string().min(8).max(6_500_000),
  filename: z.string().min(1).max(120),
  contentType: z.enum(["image/webp", "image/png", "image/jpeg", "video/mp4"]),
  folder: z.enum(["artists", "works", "videos"]),
});

const loginInputSchema = z.object({
  accessCode: z.string().min(1).max(128),
});

export const fetchStudioCmsStateFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<StudioCmsState> => {
    try {
      const { fetchStudioCmsStateServer } = await import("./studio-cms.server");
      return await fetchStudioCmsStateServer();
    } catch {
      return buildDefaultStudioCmsState();
    }
  },
);

export const getMasterSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<MasterSessionStatus> => {
    const { getMasterSessionServer } = await import("./studio-cms.server");
    return await getMasterSessionServer();
  },
);

export const loginMasterAccountFn = createServerFn({ method: "POST" })
  .validator(loginInputSchema)
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    const { loginMasterAccountServer } = await import("./studio-cms.server");
    return await loginMasterAccountServer(data.accessCode);
  });

export const logoutMasterAccountFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: boolean }> => {
    const { logoutMasterAccountServer } = await import("./studio-cms.server");
    return await logoutMasterAccountServer();
  },
);

export const uploadStudioMediaFn = createServerFn({ method: "POST" })
  .validator(uploadMediaInputSchema)
  .handler(async ({ data }): Promise<{ url: string }> => {
    const { uploadStudioMediaServer } = await import("./studio-cms.server");
    return await uploadStudioMediaServer(data);
  });

export const saveStudioCmsStateFn = createServerFn({ method: "POST" })
  .validator(cmsStateInputSchema)
  .handler(async ({ data }): Promise<StudioCmsState> => {
    const { saveStudioCmsStateServer } = await import("./studio-cms.server");
    return await saveStudioCmsStateServer(data);
  });

export const resetStudioCmsStateFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<StudioCmsState> => {
    const { resetStudioCmsStateServer } = await import("./studio-cms.server");
    return await resetStudioCmsStateServer();
  },
);
