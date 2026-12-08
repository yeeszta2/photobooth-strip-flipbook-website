import { Sticker, Motion, stickerImg } from "./stickers";
export type Stroke = { c: string; w: number; p: [number, number][] };
export const FONT = '"Segoe Script","Bradley Hand","Comic Sans MS",cursive';

const rnd = (a: number, b: number) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s) - 0.5; };
export const boilOf = (i: number, k: number, on: boolean) => (on ? { dx: rnd(i, k) * 0.008, dy: rnd(i, k + 1) * 0.008, dr: rnd(i, k + 2) * 4 } : { dx: 0, dy: 0, dr: 0 });
export function motionOf(m: Motion, i: number, n: number) {
  const ph = n > 0 ? i / n : 0, z = { dx: 0, dy: 0, dr: 0, ds: 1 };
  if (m === "float") return { ...z, dy: Math.sin(ph * 2 * Math.PI) * 0.02 };
  if (m === "bounce") return { ...z, dy: -Math.abs(Math.sin(ph * 2 * Math.PI)) * 0.05 };
  if (m === "spin") return { ...z, dr: ph * 360 };
  if (m === "twinkle") return { ...z, ds: 1 + 0.25 * Math.sin(ph * 4 * Math.PI) };
  return z;
}
export function stickerPose(s: Sticker, i: number, n: number, boil: boolean, k: number) {
  const m = motionOf(s.motion, i, n), b = boilOf(i, k, boil);
  return { x: s.x + m.dx + b.dx, y: s.y + m.dy + b.dy, rot: s.rot + m.dr + b.dr, sc: m.ds };
}
export function paintStickers(ctx: CanvasRenderingContext2D, w: number, h: number, list: Sticker[], i: number, n: number, boil: boolean) {
  list.forEach((s, k) => {
    const p = stickerPose(s, i, n, boil, k), W = s.w * w * p.sc;
    ctx.save(); ctx.translate(p.x * w, p.y * h); ctx.rotate((p.rot * Math.PI) / 180); ctx.scale(s.flip ? -1 : 1, 1);
    if (s.sid === "text") {
      ctx.font = `800 ${W * 0.28}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      ctx.lineWidth = W * 0.035; ctx.strokeStyle = "#fff"; ctx.strokeText(s.text || "", 0, 0); ctx.fillStyle = s.color || "#1A1A2E"; ctx.fillText(s.text || "", 0, 0);
    } else { const im = stickerImg(s.sid); if (im) ctx.drawImage(im, -W / 2, -W / 2, W, W); }
    ctx.restore();
  });
}
export function paintStrokes(ctx: CanvasRenderingContext2D, w: number, h: number, list: Stroke[], off = { dx: 0, dy: 0 }) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  list.forEach((s) => {
    ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = s.w;
    if (s.p.length === 1) { ctx.beginPath(); ctx.arc((s.p[0][0] + off.dx) * w, (s.p[0][1] + off.dy) * h, s.w / 2, 0, 7); ctx.fill(); return; }
    ctx.beginPath(); s.p.forEach(([x, y], k) => (k ? ctx.lineTo((x + off.dx) * w, (y + off.dy) * h) : ctx.moveTo((x + off.dx) * w, (y + off.dy) * h))); ctx.stroke();
  });
}
export function paintText(ctx: CanvasRenderingContext2D, w: number, h: number, text: string) {
  if (!text.trim()) return;
  const lines = text.split("\n").slice(0, 4), fs = h * 0.055, bh = lines.length * fs * 1.3 + fs * 0.8;
  ctx.fillStyle = "rgba(255,252,240,.88)"; ctx.fillRect(w * 0.05, h - bh - h * 0.04, w * 0.9, bh);
  ctx.fillStyle = "#1A1A2E"; ctx.font = `700 ${fs}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  lines.forEach((l, k) => ctx.fillText(l, w / 2, h - bh - h * 0.04 + fs * 1.1 + k * fs * 1.3, w * 0.86));
}
export function paintDate(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const d = new Date(), p = (n: number) => String(n).padStart(2, "0");
  ctx.save(); ctx.font = `700 ${Math.max(16, h * 0.035)}px "Courier New",monospace`; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
  ctx.shadowColor = "rgba(255,120,0,.8)"; ctx.shadowBlur = 8; ctx.fillStyle = "#FF8A1F"; ctx.fillText(`${p(d.getDate())} ${p(d.getMonth() + 1)} '${String(d.getFullYear()).slice(2)}`, w - w * 0.04, h * 0.06 + 10); ctx.restore();
}
