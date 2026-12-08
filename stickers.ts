export type Motion = "none" | "float" | "bounce" | "spin" | "twinkle";
export type Sticker = { id: string; sid: string; x: number; y: number; w: number; rot: number; flip: boolean; motion: Motion; text?: string; color?: string };

const svg = (b: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${b}</svg>`;
const STAR = "M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z";
const star = (f: string) => `<path d="${STAR}" fill="${f}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
const small = (f: string, x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">${star(f)}</g>`;
const heart = (f: string) => `<path d="M50 88C10 58 6 30 28 20C40 15 50 24 50 32C50 24 60 15 72 20C94 30 90 58 50 88Z" fill="${f}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><ellipse cx="32" cy="32" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 32 32)"/>`;
const wing = `<path d="M50 50C22 8 2 28 18 48C4 62 22 92 50 60Z"/>`;
const flower = Array.from({ length: 8 }, (_, k) => `<ellipse cx="50" cy="25" rx="11" ry="22" fill="#fff" stroke="#d9c9ff" stroke-width="2" transform="rotate(${k * 45} 50 50)"/>`).join("") + `<circle cx="50" cy="50" r="12" fill="#FFD84D" stroke="#fff" stroke-width="3"/>`;
const burst = (c: string) => Array.from({ length: 12 }, (_, k) => { const a = (k * Math.PI) / 6, r = k % 2 ? 32 : 44; return `<line x1="${50 + 14 * Math.cos(a)}" y1="${50 + 14 * Math.sin(a)}" x2="${50 + r * Math.cos(a)}" y2="${50 + r * Math.sin(a)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`; }).join("") + `<circle cx="50" cy="50" r="6" fill="#fff"/>`;
const COLS = ["#FF5A8A", "#FFD84D", "#6C4DF5", "#2EC4B6", "#FF9F1C"];
const confetti = Array.from({ length: 24 }, (_, k) => { const x = (k * 37) % 90 + 5, y = (k * 53) % 86 + 7; return k % 3 ? `<rect x="${x}" y="${y}" width="9" height="4" fill="${COLS[k % 5]}" transform="rotate(${k * 40} ${x} ${y})"/>` : `<circle cx="${x}" cy="${y}" r="3.5" fill="${COLS[k % 5]}"/>`; }).join("");
const txt = (t: string, size: number, fill: string, y = 62) => `<text x="50" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}" stroke="#1A1A2E" stroke-width="3" paint-order="stroke" font-family="Arial Black,Arial,sans-serif">${t}</text>`;

export const CATALOG: { id: string; label: string; cat: string; svg: string }[] = [
  { id: "chrome", label: "Bintang Chrome", cat: "Y2K", svg: svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9c8ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#7d8be0"/></linearGradient></defs><path d="${STAR}" fill="url(#g)" stroke="#4b5bb8" stroke-width="3" stroke-linejoin="round"/>`) },
  { id: "pinkstar", label: "Bintang Pink", cat: "Y2K", svg: svg(star("#FF7EB6")) },
  { id: "butterfly", label: "Kupu-kupu", cat: "Y2K", svg: svg(`<g fill="#B9A3FF" stroke="#fff" stroke-width="4" stroke-linejoin="round">${wing}<g transform="translate(100 0) scale(-1 1)">${wing}</g></g><rect x="47" y="30" width="6" height="40" rx="3" fill="#1A1A2E"/>`) },
  { id: "heart", label: "Hati Glossy", cat: "Y2K", svg: svg(heart("#FF4D8D")) },
  { id: "gem", label: "Permata", cat: "Y2K", svg: svg(`<polygon points="50,8 90,38 50,94 10,38" fill="#9fe7ff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M10 38H90M30 38L50 8L70 38M30 38L50 94M70 38L50 94" stroke="#fff" stroke-width="2.5" fill="none"/>`) },
  { id: "daisy", label: "Bunga Daisy", cat: "Y2K", svg: svg(flower) },
  { id: "sparkle", label: "Sparkle Emas", cat: "Sparkle", svg: svg(star("#FFE066") + small("#FFD6F5", 62, 2, 0.4) + small("#FFB3D9", 0, 58, 0.38)) },
  { id: "sparkle2", label: "Sparkle Biru", cat: "Sparkle", svg: svg(star("#A8D8FF") + small("#fff", 60, 4, 0.36) + small("#C9B6FF", 2, 60, 0.4)) },
  { id: "firework", label: "Kembang Api", cat: "Tahun Baru", svg: svg(burst("#FF5A8A")) },
  { id: "firework2", label: "Kembang Api Emas", cat: "Tahun Baru", svg: svg(burst("#FFD84D")) },
  { id: "confetti", label: "Confetti", cat: "Tahun Baru", svg: svg(confetti) },
  { id: "y2027", label: "2027", cat: "Tahun Baru", svg: svg(txt("2027", 38, "#FFD84D")) },
  { id: "hny", label: "Happy New Year", cat: "Tahun Baru", svg: svg(txt("HAPPY", 24, "#fff", 44) + txt("NEW YEAR", 24, "#FF7EB6", 72)) },
  { id: "crescent", label: "Bulan Sabit", cat: "Ramadan", svg: svg(`<path d="M64 10A42 42 0 1 0 64 90A32 32 0 1 1 64 10Z" fill="#FFD84D" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>${small("#FFD84D", 60, 24, 0.32)}`) },
  { id: "lantern", label: "Lentera", cat: "Ramadan", svg: svg(`<path d="M38 14h24M50 4v10" stroke="#7a3e00" stroke-width="4" stroke-linecap="round"/><path d="M34 22h32c8 14 8 40 0 54H34c-8-14-8-40 0-54Z" fill="#FF9F1C" stroke="#7a3e00" stroke-width="3"/><path d="M42 22c-6 18-6 36 0 54M58 22c6 18 6 36 0 54" stroke="#7a3e00" stroke-width="2" fill="none"/><path d="M42 76h16l-3 14H45Z" fill="#7a3e00"/>`) },
  { id: "diary", label: "Dear Diary", cat: "Diary", svg: svg(`<rect x="4" y="30" width="92" height="40" rx="8" fill="#FFF3B0" stroke="#1A1A2E" stroke-width="2"/><text x="50" y="56" font-size="17" text-anchor="middle" font-family="cursive" font-weight="700" fill="#1A1A2E">Dear Diary</text>`) },
  { id: "tape", label: "Washi Tape", cat: "Diary", svg: svg(`<g transform="rotate(-8 50 50)"><rect x="4" y="34" width="92" height="32" fill="#FFC8DD" opacity=".92" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/></g>`) },
];
export const URI: Record<string, string> = Object.fromEntries(CATALOG.map((c) => [c.id, "data:image/svg+xml;utf8," + encodeURIComponent(c.svg)]));
const cache = new Map<string, HTMLImageElement>();
export function preloadStickers() {
  return Promise.all(CATALOG.map((c) => new Promise<void>((res) => { const im = new Image(); im.onload = () => { cache.set(c.id, im); res(); }; im.onerror = () => res(); im.src = URI[c.id]; })));
}
export const stickerImg = (id: string) => cache.get(id);
export const uid = () => Math.random().toString(36).slice(2, 8);
