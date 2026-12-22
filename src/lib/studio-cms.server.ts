/**
 * Server-only implementation for Cochabamba Ink Master Account & Vercel Blob CMS.
 *
 * Uses Web Crypto (`globalThis.crypto.subtle`) and `@vercel/blob` so it runs cleanly
 * both on Node.js Vercel Serverless Functions and Cloudflare/Edge Nitro workers.
 */
import { del, list, put } from "@vercel/blob";
import { getCookie, getRequestProtocol, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  buildDefaultStudioCmsState,
  hydrateStudioCmsState,
  PORTFOLIO_STYLE_OPTIONS,
} from "@/data/studio-cms-defaults";
import type { MasterSessionStatus, StudioCmsState } from "@/types/studio";

const CMS_STATE_PATH = "studio-config/studio-state.json";
const MASTER_COOKIE_NAME = "cbb_master_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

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

export const cmsStatePayloadSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  artists: z.array(artistSchema).min(1).max(30),
  works: z.array(workSchema).max(250),
  team: z.array(teamSchema).max(30).optional().default([]),
});

export const uploadMediaPayloadSchema = z.object({
  fileBase64: z.string().min(8).max(6_500_000),
  filename: z.string().min(1).max(120),
  contentType: z.enum(["image/webp", "image/png", "image/jpeg", "video/mp4"]),
  folder: z.enum(["artists", "works", "videos"]),
});

function getBlobToken(): string | undefined {
  return process.env["BLOB_READ_WRITE_TOKEN"]?.trim() || undefined;
}

function getMasterAccessCode(): string | undefined {
  return process.env["MASTER_ACCESS_CODE"]?.trim() || undefined;
}

function getSessionSecret(): string | undefined {
  return (
    process.env["MASTER_SESSION_SECRET"]?.trim() ||
    process.env["MASTER_ACCESS_CODE"]?.trim() ||
    undefined
  );
}

function constantTimeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) {
    diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signPayload(payloadB64: string, secret: string): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64),
  );
  return toBase64Url(new Uint8Array(sig));
}

async function createSessionToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = JSON.stringify({ role: "master", exp });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const signature = await signPayload(payloadB64, secret);
  return `${payloadB64}.${signature}`;
}

async function verifySessionToken(token: string | undefined, secret: string | undefined): Promise<boolean> {
  if (!token || !secret) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payloadB64 || !sig) return false;

  const expectedSig = await signPayload(payloadB64, secret);
  if (!constantTimeEqual(sig, expectedSig)) return false;

  try {
    const padded = payloadB64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((payloadB64.length + 3) % 4);
    const decoded = JSON.parse(atob(padded)) as { role?: string; exp?: number };
    if (decoded.role !== "master" || typeof decoded.exp !== "number") return false;
    return decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function isSecureCookie(): boolean {
  try {
    return getRequestProtocol() === "https";
  } catch {
    return process.env["NODE_ENV"] === "production";
  }
}

export async function getMasterSessionServer(): Promise<MasterSessionStatus> {
  const secret = getSessionSecret();
  const code = getMasterAccessCode();
  const configured = Boolean(code && secret);
  if (!configured) {
    return { authenticated: false, configured: false };
  }
  const cookieToken = getCookie(MASTER_COOKIE_NAME);
  const authenticated = await verifySessionToken(cookieToken, secret);
  return { authenticated, configured: true };
}

export async function requireMasterSession(): Promise<void> {
  const session = await getMasterSessionServer();
  if (!session.authenticated) {
    throw new Error("Acceso denegado: inicia sesión con la Cuenta Maestra de Elvis Sossa.");
  }
}

export async function loginMasterAccountServer(accessCode: string): Promise<{ ok: boolean; error?: string }> {
  const expected = getMasterAccessCode();
  const secret = getSessionSecret();
  if (!expected || !secret) {
    return {
      ok: false,
      error: "Falta configurar MASTER_ACCESS_CODE en el servidor.",
    };
  }

  const trimmed = accessCode.trim();
  if (!constantTimeEqual(trimmed, expected)) {
    return {
      ok: false,
      error: "Clave maestra incorrecta. Verifica tu contraseña e inténtalo de nuevo.",
    };
  }

  const token = await createSessionToken(secret);
  setCookie(MASTER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return { ok: true };
}

export async function logoutMasterAccountServer(): Promise<{ ok: boolean }> {
  setCookie(MASTER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  });
  return { ok: true };
}

export async function fetchStudioCmsStateServer(): Promise<StudioCmsState> {
  const token = getBlobToken();
  if (!token) {
    return buildDefaultStudioCmsState();
  }

  try {
    const result = await list({
      prefix: CMS_STATE_PATH,
      limit: 5,
      token,
    });
    const exactBlob = result.blobs.find((b) => b.pathname === CMS_STATE_PATH);
    if (!exactBlob) {
      return buildDefaultStudioCmsState();
    }

    const cacheBustUrl = `${exactBlob.url}${exactBlob.url.includes("?") ? "&" : "?"}t=${new Date(exactBlob.uploadedAt).getTime()}`;
    const response = await fetch(cacheBustUrl, { cache: "no-store" });
    if (!response.ok) {
      return buildDefaultStudioCmsState();
    }

    const json = (await response.json()) as Partial<StudioCmsState>;
    return hydrateStudioCmsState(json);
  } catch (err) {
    console.warn("[studio-cms] Using bundled defaults:", err);
    return buildDefaultStudioCmsState();
  }
}

export async function uploadStudioMediaServer(
  input: z.infer<typeof uploadMediaPayloadSchema>,
): Promise<{ url: string }> {
  await requireMasterSession();

  const token = getBlobToken();
  if (!token) {
    throw new Error("Vercel Blob no está conectado (falta BLOB_READ_WRITE_TOKEN).");
  }

  const cleanBase64 = input.fileBase64.includes(",")
    ? input.fileBase64.split(",").pop() ?? ""
    : input.fileBase64;
  const binary = atob(cleanBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  if (bytes.byteLength === 0 || bytes.byteLength > 4_300_000) {
    throw new Error("El archivo excede el tamaño máximo permitido (4 MB).");
  }

  const safeName = input.filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "media";

  const blob = await put(`studio-media/${input.folder}/${safeName}`, new Blob([bytes], { type: input.contentType }), {
    access: "public",
    contentType: input.contentType,
    addRandomSuffix: true,
    token,
  });

  return { url: blob.url };
}

function collectReferencedBlobUrls(state: StudioCmsState): Set<string> {
  const urls = new Set<string>();
  for (const a of state.artists) {
    if (a.avatarUrl.includes("blob.vercel-storage.com")) urls.add(a.avatarUrl);
    if (a.heroImageUrl.includes("blob.vercel-storage.com")) urls.add(a.heroImageUrl);
  }
  for (const w of state.works) {
    if (w.imageUrl.includes("blob.vercel-storage.com")) urls.add(w.imageUrl);
    if (w.videoUrl && w.videoUrl.includes("blob.vercel-storage.com")) urls.add(w.videoUrl);
  }
  return urls;
}

export async function saveStudioCmsStateServer(
  input: z.infer<typeof cmsStatePayloadSchema>,
): Promise<StudioCmsState> {
  await requireMasterSession();

  const token = getBlobToken();
  if (!token) {
    throw new Error("Vercel Blob no está conectado (falta BLOB_READ_WRITE_TOKEN).");
  }

  const previousState = await fetchStudioCmsStateServer();
  const nextState = hydrateStudioCmsState({
    ...input,
    updatedAt: new Date().toISOString(),
  } as Partial<StudioCmsState>);

  await put(CMS_STATE_PATH, JSON.stringify(nextState), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    token,
  });

  // Clean up orphaned Vercel Blob media no longer referenced
  const prevUrls = collectReferencedBlobUrls(previousState);
  const nextUrls = collectReferencedBlobUrls(nextState);
  const orphaned = [...prevUrls].filter((url) => !nextUrls.has(url));
  if (orphaned.length > 0) {
    await del(orphaned, { token }).catch(() => {
      // Non-fatal cleanup
    });
  }

  return nextState;
}

export async function resetStudioCmsStateServer(): Promise<StudioCmsState> {
  await requireMasterSession();

  const token = getBlobToken();
  const defaults = buildDefaultStudioCmsState();
  if (!token) return defaults;

  const existing = await list({ prefix: CMS_STATE_PATH, limit: 5, token });
  const toDelete = existing.blobs.map((b) => b.url);
  if (toDelete.length > 0) {
    await del(toDelete, { token }).catch(() => {});
  }

  return defaults;
}
