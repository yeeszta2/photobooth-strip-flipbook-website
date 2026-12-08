type RGB = [number, number, number];
export const ADJ = [
  { id: "exposure", label: "Exposure", min: -100 }, { id: "brightness", label: "Brightness", min: -100 },
  { id: "contrast", label: "Contrast", min: -100 }, { id: "highlights", label: "Highlights", min: -100 },
  { id: "shadows", label: "Shadows", min: -100 }, { id: "saturation", label: "Saturation", min: -100 },
  { id: "warmth", label: "Warmth", min: -100 }, { id: "grain", label: "Grain", min: 0 }, { id: "vignette", label: "Vignette", min: 0 },
] as const;
export type AdjId = (typeof ADJ)[number]["id"];
export type Look = { filter: string; amount: number; adj: Record<AdjId, number> };
export const defaultLook = (): Look => ({ filter: "none", amount: 100, adj: { exposure: 0, brightness: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0, grain: 0, vignette: 0 } });

const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
export const FILTERS: { id: string; label: string; fn?: (r: number, g: number, b: number) => RGB }[] = [
  { id: "none", label: "Asli" },
  { id: "film", label: "Film Hangat", fn: (r, g, b) => [r * 1.08 + 10, g * 1.02 + 4, b * 0.86 + 14] },
  { id: "cool", label: "Cool Fade", fn: (r, g, b) => [r * 0.92 + 10, g * 0.98 + 10, b * 1.08 + 22] },
  { id: "pink", label: "Soft Pink", fn: (r, g, b) => [r * 1.06 + 22, g * 0.98 + 8, b * 1.04 + 18] },
  { id: "ccd", label: "CCD Flash", fn: (r, g, b) => [(r - 128) * 1.25 + 150, (g - 128) * 1.2 + 142, (b - 128) * 1.18 + 152] },
  { id: "polaroid", label: "Polaroid Fade", fn: (r, g, b) => [r * 0.88 + 30, g * 0.9 + 30, b * 0.8 + 34] },
  { id: "dream", label: "Dreamy Glow", fn: (r, g, b) => [(r - 128) * 0.8 + 162, (g - 128) * 0.8 + 156, (b - 128) * 0.8 + 172] },
  { id: "bw", label: "Hitam Putih", fn: (r, g, b) => { const y = lum(r, g, b); return [y, y, y]; } },
  { id: "y2k", label: "Y2K Chrome", fn: (r, g, b) => { const y = lum(r, g, b); return [(r - 128) * 1.2 + 128 + (y > 128 ? 14 : -6), (g - 128) * 1.15 + 128, (b - 128) * 1.2 + 128 + (y > 128 ? -4 : 18)]; } },
];
const cl = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function applyLook(ctx: CanvasRenderingContext2D, w: number, h: number, look: Look) {
  const a = look.adj, F = FILTERS.find((f) => f.id === look.filter)?.fn, t = look.amount / 100;
  const ex = Math.pow(2, (a.exposure / 100) * 1.2), br = a.brightness * 0.9, ct = 1 + a.contrast / 100, sat = 1 + a.saturation / 100;
  const wm = a.warmth * 0.35, gr = a.grain * 0.9, vg = a.vignette / 100, cx = w / 2, cy = h / 2, maxd = Math.hypot(cx, cy);
  if (!F && !a.exposure && !a.brightness && !a.contrast && !a.highlights && !a.shadows && !a.saturation && !a.warmth && !gr && !vg) return;
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let p = 0, i = 0; p < d.length; p += 4, i++) {
    let r = d[p], g = d[p + 1], b = d[p + 2];
    if (F) { const f = F(r, g, b); r += (f[0] - r) * t; g += (f[1] - g) * t; b += (f[2] - b) * t; }
    r = r * ex + br; g = g * ex + br; b = b * ex + br;
    let y = lum(r, g, b);
    if (a.highlights || a.shadows) { const add = a.highlights * 0.4 * Math.max(0, (y - 128) / 127) + a.shadows * 0.4 * Math.max(0, (128 - y) / 128); r += add; g += add; b += add; }
    r = (r - 128) * ct + 128; g = (g - 128) * ct + 128; b = (b - 128) * ct + 128;
    y = lum(r, g, b); r = y + (r - y) * sat; g = y + (g - y) * sat; b = y + (b - y) * sat;
    r += wm; b -= wm;
    if (vg) { const dd = Math.hypot((i % w) - cx, ((i / w) | 0) - cy) / maxd, f = 1 - vg * Math.pow(dd, 2.2) * 0.9; r *= f; g *= f; b *= f; }
    if (gr) { const n = (Math.random() - 0.5) * gr; r += n; g += n; b += n; }
    d[p] = cl(r); d[p + 1] = cl(g); d[p + 2] = cl(b);
  }
  ctx.putImageData(img, 0, 0);
}
