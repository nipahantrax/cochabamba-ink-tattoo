/**
 * Client-side Image & Media Normalizer for Cochabamba Ink Master Studio.
 *
 * Prevents broken aspect ratios, giant multi-megabyte smartphone files, or opaque
 * rectangular backgrounds from ever breaking the Hero stage or mobile loading speed.
 */

export const HERO_CUTOUT_WIDTH = 720;
export const HERO_CUTOUT_HEIGHT = 1021;

export interface AnalyzedHeroImage {
  img: HTMLImageElement;
  width: number;
  height: number;
  hasTransparency: boolean;
  transparentRatio: number;
  previewUrl: string;
}

export interface NormalizedAssetPayload {
  fileBase64: string;
  contentType: "image/webp" | "image/png" | "image/jpeg" | "video/mp4";
  previewUrl: string;
  sizeBytes: number;
  filename: string;
}

function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; url: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen. Verifica que sea PNG, JPG o WEBP válido."));
    };
    img.src = url;
  });
}

async function canvasToWebpPayload(
  canvas: HTMLCanvasElement,
  filename: string,
  quality = 0.88,
): Promise<NormalizedAssetPayload> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("No se pudo procesar la imagen."));
      },
      "image/webp",
      quality,
    );
  });

  const base64 = await blobToBase64(blob);
  const previewUrl = `data:image/webp;base64,${base64}`;
  return {
    fileBase64: base64,
    contentType: "image/webp",
    previewUrl,
    sizeBytes: blob.size,
    filename: filename.replace(/\.[^.]+$/, "") + ".webp",
  };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("Error leyendo el archivo."));
    reader.readAsDataURL(blob);
  });
}

export async function analyzeHeroCutoutFile(file: File): Promise<AnalyzedHeroImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Solo se aceptan imágenes PNG o WEBP sin fondo.");
  }

  const { img, url } = await loadImageFromFile(file);
  const sampleW = 160;
  const sampleH = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * sampleW));
  const canvas = document.createElement("canvas");
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas no disponible en este navegador.");
  }
  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  let transparentPixels = 0;
  const totalPixels = sampleW * sampleH;
  for (let i = 3; i < data.length; i += 4) {
    if ((data[i] ?? 255) < 235) transparentPixels++;
  }

  const transparentRatio = transparentPixels / Math.max(1, totalPixels);
  return {
    img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    hasTransparency: transparentRatio >= 0.04,
    transparentRatio,
    previewUrl: url,
  };
}

/**
 * Edge-connected flood-fill background removal for accidental solid-backdrop uploads.
 * Only clears background pixels reachable from the perimeter so enclosed eyes/clothing stay safe.
 */
function stripExteriorBackground(img: HTMLImageElement, tolerance: number): HTMLCanvasElement {
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const px = imageData.data;

  // Sample average edge/corner RGB
  const sampleCoords = [
    [2, 2],
    [w - 3, 2],
    [2, Math.floor(h * 0.25)],
    [w - 3, Math.floor(h * 0.25)],
  ];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (const [sx, sy] of sampleCoords) {
    const cx = Math.max(0, Math.min(w - 1, sx ?? 0));
    const cy = Math.max(0, Math.min(h - 1, sy ?? 0));
    const idx = (cy * w + cx) * 4;
    if ((px[idx + 3] ?? 255) > 200) {
      rSum += px[idx] ?? 0;
      gSum += px[idx + 1] ?? 0;
      bSum += px[idx + 2] ?? 0;
      count++;
    }
  }
  if (count === 0) return canvas;

  const bgR = rSum / count;
  const bgG = gSum / count;
  const bgB = bSum / count;
  const hardDist = tolerance;
  const softDist = tolerance + 22;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++]!;
    const x = p % w;
    const y = Math.floor(p / w);
    const idx = p * 4;
    const dr = (px[idx] ?? 0) - bgR;
    const dg = (px[idx + 1] ?? 0) - bgG;
    const db = (px[idx + 2] ?? 0) - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist <= softDist) {
      if (dist <= hardDist) {
        px[idx + 3] = 0;
      } else {
        const factor = (dist - hardDist) / (softDist - hardDist);
        px[idx + 3] = Math.round((px[idx + 3] ?? 255) * factor);
      }

      if (x > 0) enqueue(x - 1, y);
      if (x < w - 1) enqueue(x + 1, y);
      if (y > 0) enqueue(x, y - 1);
      if (y < h - 1) enqueue(x, y + 1);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function getOpaqueBounds(source: HTMLCanvasElement): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const ctx = source.getContext("2d");
  if (!ctx) return { x: 0, y: 0, w: source.width, h: source.height };

  const { width, height } = source;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3] ?? 0;
      if (a > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { x: 0, y: 0, w: width, h: height };
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export async function renderNormalizedHeroAndAvatar(
  analyzed: AnalyzedHeroImage,
  options: {
    scale: number;
    offsetY: number;
    redRimGlow: boolean;
    autoStripBg: boolean;
    bgTolerance: number;
    filename: string;
  },
): Promise<{
  heroCutout: NormalizedAssetPayload;
  avatar: NormalizedAssetPayload;
}> {
  let workingCanvas: HTMLCanvasElement;
  if (!analyzed.hasTransparency && options.autoStripBg) {
    workingCanvas = stripExteriorBackground(analyzed.img, options.bgTolerance);
  } else {
    workingCanvas = document.createElement("canvas");
    workingCanvas.width = analyzed.width;
    workingCanvas.height = analyzed.height;
    const wCtx = workingCanvas.getContext("2d");
    wCtx?.drawImage(analyzed.img, 0, 0);
  }

  const bounds = getOpaqueBounds(workingCanvas);

  // 1. Render 720x1021 studio-aligned hero cutout
  const heroCanvas = document.createElement("canvas");
  heroCanvas.width = HERO_CUTOUT_WIDTH;
  heroCanvas.height = HERO_CUTOUT_HEIGHT;
  const hCtx = heroCanvas.getContext("2d");
  if (!hCtx) throw new Error("No se pudo inicializar el lienzo del estudio.");

  const baseFitScale = Math.min(
    (HERO_CUTOUT_WIDTH * 0.92) / bounds.w,
    (HERO_CUTOUT_HEIGHT * 0.9) / bounds.h,
  );
  const drawW = bounds.w * baseFitScale * options.scale;
  const drawH = bounds.h * baseFitScale * options.scale;
  const drawX = (HERO_CUTOUT_WIDTH - drawW) / 2;
  const drawY = HERO_CUTOUT_HEIGHT - drawH - 28 + options.offsetY * 3;

  hCtx.save();
  if (options.redRimGlow) {
    hCtx.shadowColor = "rgba(218, 36, 48, 0.58)";
    hCtx.shadowBlur = 28;
    hCtx.shadowOffsetX = 0;
    hCtx.shadowOffsetY = -2;
  }
  hCtx.drawImage(workingCanvas, bounds.x, bounds.y, bounds.w, bounds.h, drawX, drawY, drawW, drawH);
  hCtx.restore();

  // Bottom vignette mask so torso blends smoothly behind hero wordmark
  hCtx.save();
  hCtx.globalCompositeOperation = "destination-out";
  const fade = hCtx.createLinearGradient(0, HERO_CUTOUT_HEIGHT * 0.78, 0, HERO_CUTOUT_HEIGHT);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  hCtx.fillStyle = fade;
  hCtx.fillRect(0, HERO_CUTOUT_HEIGHT * 0.78, HERO_CUTOUT_WIDTH, HERO_CUTOUT_HEIGHT * 0.22);
  hCtx.restore();

  // 2. Auto-render 512x512 studio circular avatar centered on head/shoulders
  const avCanvas = document.createElement("canvas");
  avCanvas.width = 512;
  avCanvas.height = 512;
  const aCtx = avCanvas.getContext("2d");
  if (!aCtx) throw new Error("No se pudo generar el avatar.");

  const grad = aCtx.createRadialGradient(256, 220, 30, 256, 256, 320);
  grad.addColorStop(0, "#3a0e12");
  grad.addColorStop(0.58, "#160709");
  grad.addColorStop(1, "#070405");
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, 512, 512);

  const cropSize = Math.min(bounds.w, bounds.h * 0.62);
  const cropX = bounds.x + (bounds.w - cropSize) / 2;
  const cropY = bounds.y;
  aCtx.drawImage(workingCanvas, cropX, cropY, cropSize, cropSize, 26, 22, 460, 460);

  const [heroCutout, avatar] = await Promise.all([
    canvasToWebpPayload(heroCanvas, `${options.filename}-cutout`, 0.9),
    canvasToWebpPayload(avCanvas, `${options.filename}-avatar`, 0.88),
  ]);

  return { heroCutout, avatar };
}

export async function normalizePortfolioWorkFile(file: File): Promise<NormalizedAssetPayload> {
  if (file.type === "video/mp4") {
    if (file.size > 4_000_000) {
      throw new Error("El video MP4 debe pesar menos de 4 MB para cargar rápido en celulares.");
    }
    const base64 = await blobToBase64(file);
    return {
      fileBase64: base64,
      contentType: "video/mp4",
      previewUrl: URL.createObjectURL(file),
      sizeBytes: file.size,
      filename: file.name,
    };
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Formato no compatible. Sube fotos JPG/PNG/WEBP o videos MP4.");
  }

  const { img, url } = await loadImageFromFile(file);
  try {
    const maxSide = 1200;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas no disponible.");
    ctx.drawImage(img, 0, 0, w, h);

    return await canvasToWebpPayload(canvas, file.name, 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}
