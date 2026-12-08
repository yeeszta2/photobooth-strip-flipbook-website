export function drawCover(g: CanvasRenderingContext2D, src: CanvasImageSource, x: number, y: number, w: number, h: number) {
  const sw = src instanceof HTMLVideoElement ? src.videoWidth : src instanceof HTMLImageElement ? src.naturalWidth : (src as HTMLCanvasElement).width;
  const sh = src instanceof HTMLVideoElement ? src.videoHeight : src instanceof HTMLImageElement ? src.naturalHeight : (src as HTMLCanvasElement).height;
  if (!sw || !sh) return;
  const k = Math.max(w / sw, h / sh), cw = w / k, ch = h / k;
  g.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, x, y, w, h);
}
export type Bg = { c: string; dark: boolean; p: string };
export const BG_COLORS: { c: string; dark: boolean }[] = [
  { c: "#FFFFFF", dark: false }, { c: "#FFF8E7", dark: false }, { c: "#E8D5B5", dark: false }, { c: "#1A1A2E", dark: true }, { c: "#6C4DF5", dark: true }, { c: "#111111", dark: true },
  ...Array.from({ length: 24 }, (_, i) => ({ c: `hsl(${i * 15} 75% 86%)`, dark: false })),
];
export const PATTERNS = [["none", "Polos"], ["grid", "Kotak"], ["dots", "Titik"], ["lines", "Buku"], ["check", "Papan"]] as const;
export function paintBg(g: CanvasRenderingContext2D, W: number, H: number, bg: Bg) {
  g.fillStyle = bg.c; g.fillRect(0, 0, W, H);
  const ink = bg.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.09)"; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 2;
  if (bg.p === "grid") { for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  if (bg.p === "lines") for (let y = 44; y < H; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  if (bg.p === "dots") for (let y = 18; y < H; y += 36) for (let x = 18; x < W; x += 36) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  if (bg.p === "check") for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) if (((x + y) / 40) % 2 === 0) g.fillRect(x, y, 40, 40);
}
export function vintage(g: CanvasRenderingContext2D, W: number, H: number) {
  g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "rgba(255,220,170,.35)"; g.fillRect(0, 0, W, H); g.restore();
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let p = 0; p < d.length; p += 4) { const n = (Math.random() - 0.5) * 28; d[p] += n; d[p + 1] += n; d[p + 2] += n; }
  g.putImageData(img, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.38)");
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}
