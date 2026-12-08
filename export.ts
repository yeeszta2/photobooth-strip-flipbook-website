import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { BASE_MS } from "./config";

export function loadImages(urls: string[]) {
  return Promise.all(urls.map((u) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; })));
}
export function sequence(n: number, boom: boolean) {
  const f = Array.from({ length: n }, (_, i) => i);
  return boom && n > 2 ? [...f, ...f.slice(1, -1).reverse()] : f;
}
export function download(url: string, name: string) { const a = document.createElement("a"); a.href = url; a.download = name; a.click(); }

// GIF dengan kompresi adaptif: turunkan resolusi dan jumlah warna sampai <= 2 MB
export async function makeGif(frames: string[], speed: number, boom: boolean, maxBytes = 2 * 1024 * 1024) {
  const imgs = await loadImages(frames), seq = sequence(imgs.length, boom), delay = Math.round(BASE_MS / speed);
  const tries: [number, number][] = [[480, 256], [400, 128], [320, 128], [320, 64], [240, 64]];
  let best: { blob: Blob; w: number; colors: number } | null = null;
  for (const [w, colors] of tries) {
    const h = Math.round((w * imgs[0].naturalHeight) / imgs[0].naturalWidth);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true })!, enc = GIFEncoder();
    const cache = new Map<number, { index: Uint8Array; palette: number[][] }>();
    for (const k of seq) {
      let e = cache.get(k);
      if (!e) { g.drawImage(imgs[k], 0, 0, w, h); const { data } = g.getImageData(0, 0, w, h); const palette = quantize(data, colors); e = { index: applyPalette(data, palette), palette }; cache.set(k, e); }
      enc.writeFrame(e.index, w, h, { palette: e.palette, delay });
    }
    enc.finish(); const bytes = enc.bytes();
    best = { blob: new Blob([bytes as unknown as BlobPart], { type: "image/gif" }), w, colors };
    if (bytes.length <= maxBytes) break;
  }
  return best!;
}

// Video MP4/WebM (+ audio opsional) lewat MediaRecorder
export async function recordVideo(frames: string[], speed: number, boom: boolean, audio?: { file: Blob; start: number }, seconds = 6) {
  const imgs = await loadImages(frames), c = document.createElement("canvas");
  c.width = imgs[0].naturalWidth; c.height = imgs[0].naturalHeight;
  const g = c.getContext("2d")!;
  const mime = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
  const stream = c.captureStream(30);
  let ac: AudioContext | undefined, au: HTMLAudioElement | undefined;
  if (audio) {
    au = new Audio(URL.createObjectURL(audio.file));
    await new Promise((r) => { au!.onloadedmetadata = () => r(null); });
    au.currentTime = audio.start; ac = new AudioContext();
    const dest = ac.createMediaStreamDestination(); ac.createMediaElementSource(au).connect(dest);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  }
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 1_500_000 } : undefined);
  const chunks: Blob[] = []; rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise<Blob>((res) => { rec.onstop = () => res(new Blob(chunks, { type: mime || "video/webm" })); });
  const seq = sequence(imgs.length, boom), step = BASE_MS / speed, total = Math.max(seconds * 1000, seq.length * step);
  rec.start(); if (ac) await ac.resume(); au?.play();
  const t0 = performance.now();
  await new Promise<void>((res) => { const draw = (t: number) => { const e = t - t0; if (e >= total) return res(); g.drawImage(imgs[seq[Math.floor(e / step) % seq.length]], 0, 0, c.width, c.height); requestAnimationFrame(draw); }; requestAnimationFrame(draw); });
  rec.stop(); au?.pause();
  const blob = await done; ac?.close();
  return { blob, ext: mime.includes("mp4") ? "mp4" : "webm" };
}
