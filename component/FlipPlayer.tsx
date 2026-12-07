"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE_MS } from "@/lib/config";
import { loadImages } from "@/lib/export";

type P = { frames: string[]; speed: number; setSpeed: (n: number) => void; boom: boolean; setBoom: (b: boolean) => void };

export default function FlipPlayer({ frames, speed, setSpeed, boom, setBoom }: P) {
  const cv = useRef<HTMLCanvasElement>(null), imgs = useRef<HTMLImageElement[]>([]);
  const [i, setI] = useState(0), [play, setPlay] = useState(false), [ready, setReady] = useState(false);
  const iRef = useRef(0), dir = useRef(1), speedRef = useRef(speed), boomRef = useRef(boom), drag = useRef(false);
  speedRef.current = speed; boomRef.current = boom;

  useEffect(() => {
    loadImages(frames).then((a) => { imgs.current = a; if (cv.current) { cv.current.width = a[0].naturalWidth; cv.current.height = a[0].naturalHeight; } setReady(true); });
  }, [frames]);
  useEffect(() => { const im = imgs.current[i], c = cv.current; if (ready && im && c) c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height); }, [i, ready]);

  const show = useCallback((n: number) => { const k = Math.max(0, Math.min(frames.length - 1, n)); iRef.current = k; setI(k); }, [frames.length]);
  useEffect(() => {
    if (!play) return;
    let raf = 0, last = performance.now(), acc = 0;
    const adv = () => {
      const N = frames.length; let n = iRef.current + dir.current;
      if (boomRef.current) { if (n >= N) { dir.current = -1; n = N - 2; } else if (n < 0) { dir.current = 1; n = 1; } }
      else { dir.current = 1; n = (n + N) % N; }
      show(n);
    };
    const tick = (t: number) => { acc += t - last; last = t; const step = BASE_MS / speedRef.current; while (acc >= step) { acc -= step; adv(); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, frames.length, show]);

  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return Math.floor(Math.min(0.9999, Math.max(0, (e.clientX - r.left) / r.width)) * frames.length); };

  return (
    <div className="grid gap-4 text-left md:grid-cols-[1fr_220px]">
      <div className="card bg-dark">
        <div className="relative overflow-hidden rounded-2xl bg-black">
          <canvas ref={cv} width={640} height={480} aria-label="Frame flipbook" tabIndex={0}
            className="block h-auto w-full cursor-ew-resize touch-pan-y select-none"
            onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setPlay(false); show(at(e)); }}
            onPointerMove={(e) => { if (drag.current) show(at(e)); }}
            onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}
            onKeyDown={(e) => { if (e.key === "ArrowRight") { setPlay(false); show(i + 1); } if (e.key === "ArrowLeft") { setPlay(false); show(i - 1); } }} />
          <span className="absolute bottom-3 right-3 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold" aria-live="polite">{i + 1}/{frames.length}</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pt-3">
          {frames.map((u, k) => (
            <button key={k} aria-label={`Frame ${k + 1}`} aria-current={k === i ? "true" : undefined} onClick={() => { setPlay(false); show(k); }}
              className={`h-12 w-12 flex-none rounded-lg border-2 bg-cover bg-center ${k === i ? "border-brand outline outline-2 outline-white" : "border-transparent"}`}
              style={{ backgroundImage: `url(${u})` }} />
          ))}
        </div>
      </div>
      <aside className="card flex flex-col gap-3">
        <label htmlFor="scrub" className="label">Scrubbing frame</label>
        <input id="scrub" type="range" min={0} max={Math.max(0, frames.length - 1)} value={i} onChange={(e) => { setPlay(false); show(+e.target.value); }} />
        <div className="grid grid-cols-2 gap-2">
          <button className="btn btn-soft" onClick={() => setPlay((p) => !p)}>{play ? "Berhenti" : "Putar"}</button>
          <button className="btn btn-soft" aria-pressed={boom} onClick={() => { dir.current = 1; setBoom(!boom); }}>Boomerang</button>
        </div>
        <label htmlFor="spd" className="label">Kecepatan <span className="text-brand">{speed.toFixed(1).replace(".0", "")}×</span></label>
        <input id="spd" type="range" min={0.5} max={2} step={0.1} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
      </aside>
    </div>
  );
}
