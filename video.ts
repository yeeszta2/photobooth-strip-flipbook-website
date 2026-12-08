import { drawCover } from "./draw";
export async function framesFromVideo(file: File, n: number) {
  const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.src = URL.createObjectURL(file);
  await new Promise<void>((res, rej) => { v.onloadedmetadata = () => res(); v.onerror = () => rej(new Error("video")); });
  const c = document.createElement("canvas"); c.width = 640; c.height = 480; const g = c.getContext("2d")!, out: string[] = [];
  for (let k = 0; k < n; k++) {
    v.currentTime = Math.min(v.duration - 0.05, (k / Math.max(1, n - 1)) * v.duration);
    await new Promise<void>((r) => { v.onseeked = () => r(); });
    drawCover(g, v, 0, 0, 640, 480); out.push(c.toDataURL("image/jpeg", 0.82));
  }
  URL.revokeObjectURL(v.src); return out;
}
