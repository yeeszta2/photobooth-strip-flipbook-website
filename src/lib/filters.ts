export type FilterId = "none" | "grayscale" | "sepia" | "y2k" | "retro" | "pixel";
export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "none", label: "Normal" }, { id: "grayscale", label: "Grayscale" }, { id: "sepia", label: "Sepia" },
  { id: "y2k", label: "Y2K Dither" }, { id: "retro", label: "Retro Warm" }, { id: "pixel", label: "Blur Privasi" },
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function applyFilter(ctx: CanvasRenderingContext2D, w: number, h: number, id: FilterId) {
  if (id === "none") return;
  if (id === "pixel") {
    const s = Math.max(8, Math.round(w / 24));
    const t = document.createElement("canvas"); t.width = Math.ceil(w / s); t.height = Math.ceil(h / s);
    t.getContext("2d")!.drawImage(ctx.canvas, 0, 0, t.width, t.height);
    ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, w, h); ctx.drawImage(t, 0, 0, w, h); ctx.imageSmoothingEnabled = true;
    return;
  }
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let p = 0, i = 0; p < d.length; p += 4, i++) {
    const r = d[p], g = d[p + 1], b = d[p + 2], y = 0.299 * r + 0.587 * g + 0.114 * b;
    if (id === "grayscale") { d[p] = d[p + 1] = d[p + 2] = y; }
    else if (id === "sepia") { d[p] = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b); d[p + 1] = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b); d[p + 2] = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b); }
    else if (id === "retro") { d[p] = Math.min(255, r * 1.12 + 12); d[p + 1] = Math.min(255, g * 1.02 + 4); d[p + 2] = b * 0.82; }
    else if (id === "y2k") {
      const x = i % w, yy = Math.floor(i / w), th = (BAYER[(yy % 4) * 4 + (x % 4)] / 16 - 0.5) * 64;
      const q = (v: number) => Math.max(0, Math.min(255, Math.round((v + th) / 85) * 85));
      d[p] = q(r * 0.9 + 20); d[p + 1] = q(g); d[p + 2] = q(b * 1.1 + 20);
    }
  }
  ctx.putImageData(img, 0, 0);
}
