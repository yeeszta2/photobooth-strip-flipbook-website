"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFrames } from "@/components/FramesProvider";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function CameraPage() {
  const { mode, setFrames } = useFrames(), router = useRouter(), flip = mode === "flipbook";
  const video = useRef<HTMLVideoElement>(null), onion = useRef<HTMLCanvasElement>(null), grab = useRef<HTMLCanvasElement | null>(null), stream = useRef<MediaStream | null>(null);
  const [on, setOn] = useState(false), [err, setErr] = useState(""), [count, setCount] = useState<number | null>(null), [busy, setBusy] = useState(false), [taken, setTaken] = useState(0);
  const [n, setN] = useState(16), [ms, setMs] = useState(250), [skin, setSkin] = useState(true);

  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); };
  useEffect(() => stopCam, []);

  const startCam = async () => {
    setErr("");
    if (!navigator.mediaDevices?.getUserMedia) { setErr("Kamera butuh HTTPS atau localhost, dan browser yang mendukung WebRTC."); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false });
      stream.current = s; video.current!.srcObject = s; await video.current!.play(); setOn(true);
    } catch (e) {
      setErr((e as DOMException).name === "NotAllowedError" ? "Izin kamera ditolak. Izinkan kamera lewat ikon gembok di address bar, lalu coba lagi." : "Kamera tidak ditemukan atau sedang dipakai aplikasi lain.");
    }
  };

  // Frame disimpan mirror (seperti live preview) dan dipotong 4:3, supaya onion skin searah
  const snap = () => {
    const v = video.current!, c = grab.current || (grab.current = document.createElement("canvas"));
    const sw = Math.min(v.videoWidth, (v.videoHeight * 4) / 3), sh = (sw * 3) / 4, sx = (v.videoWidth - sw) / 2, sy = (v.videoHeight - sh) / 2;
    c.width = 640; c.height = 480;
    const g = c.getContext("2d")!; g.save(); g.translate(640, 0); g.scale(-1, 1); g.drawImage(v, sx, sy, sw, sh, 0, 0, 640, 480); g.restore();
    return { url: c.toDataURL("image/jpeg", 0.82), canvas: c };
  };
  const drawOnion = (c: HTMLCanvasElement) => { const o = onion.current; if (!o) return; o.width = 640; o.height = 480; o.getContext("2d")!.drawImage(c, 0, 0); };
  const countdown = async () => { for (let k = 3; k > 0; k--) { setCount(k); await sleep(1000); } setCount(null); };

  const run = async () => {
    setBusy(true); setTaken(0); const out: string[] = [];
    if (flip) {
      await countdown(); const t0 = performance.now();
      for (let k = 0; k < n; k++) { const w = t0 + k * ms - performance.now(); if (w > 0) await sleep(w); const s = snap(); out.push(s.url); setTaken(k + 1); drawOnion(s.canvas); }
    } else {
      for (let k = 0; k < 4; k++) { await countdown(); out.push(snap().url); setTaken(k + 1); await sleep(400); }
    }
    stopCam(); setFrames(out); router.push("/preview");
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-4 md:grid-cols-[1fr_220px]">
      <div className="card">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-dark">
          <video ref={video} playsInline muted className="h-full w-full -scale-x-100 object-cover" />
          <canvas ref={onion} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ opacity: flip && skin ? 0.3 : 0 }} />
          {!on && <div className="absolute inset-0 grid place-items-center p-6 text-center text-white"><div><p className="font-extrabold">Kamera belum aktif</p><p className="text-sm text-white/70">Izinkan kamera untuk memulai.</p></div></div>}
          {count !== null && <div className="absolute inset-0 grid place-items-center bg-black/30 text-8xl font-extrabold text-white" aria-live="assertive">{count}</div>}
          {busy && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-extrabold" aria-live="polite">Foto {taken}/{flip ? n : 4}</span>}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {!on ? <button className="btn" onClick={startCam}>Aktifkan Kamera</button> : <>
            <button className="btn" onClick={run} disabled={busy}>{busy ? "Mengambil…" : "Mulai Ambil Foto"}</button>
            <button className="btn btn-soft" onClick={stopCam} disabled={busy}>Matikan Kamera</button></>}
        </div>
        {err && <p role="alert" className="mt-3 text-center text-sm font-bold text-red-700">{err}</p>}
      </div>
      <aside className="card flex flex-col gap-3">
        <p className="text-xs font-extrabold tracking-widest text-brand">MODE AKTIF</p>
        <h1 className="text-2xl font-extrabold">{flip ? "Digital Flipbook" : "Photo Strip"}</h1>
        {flip ? <>
          <label htmlFor="n" className="label">Jumlah frame <span className="text-brand">{n}</span></label>
          <input id="n" type="range" min={8} max={16} step={4} value={n} disabled={busy} onChange={(e) => setN(+e.target.value)} />
          <label htmlFor="ms" className="label">Interval capture <span className="text-brand">{ms} ms</span></label>
          <input id="ms" type="range" min={100} max={400} step={50} value={ms} disabled={busy} onChange={(e) => setMs(+e.target.value)} />
          <label className="flex min-h-[44px] items-center gap-3 text-sm font-extrabold"><input type="checkbox" checked={skin} onChange={(e) => setSkin(e.target.checked)} className="h-5 w-5 accent-brand" />Onion skinning (30%)</label>
        </> : <p className="text-sm text-mute">4 foto dengan countdown 3-2-1 di tiap foto.</p>}
        <div className="mt-auto rounded-2xl bg-[#F1EEFF] p-3 text-xs text-mute"><b className="text-brand">Privasi kamera</b><br />Stream tidak dikirim ke server. Kamera dimatikan setelah sesi selesai atau halaman ditutup.</div>
      </aside>
    </div>
  );
}
