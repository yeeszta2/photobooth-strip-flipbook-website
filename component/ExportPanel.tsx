"use client";
import { useState } from "react";
import { makeGif, recordVideo, download } from "@/lib/export";
import { AUDIO_PRESETS } from "@/lib/config";

type Out = { url: string; kb: number; note: string; ext: string };
export default function ExportPanel({ frames, speed, boom }: { frames: string[]; speed: number; boom: boolean }) {
  const [gif, setGif] = useState<Out | null>(null), [vid, setVid] = useState<Out | null>(null), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const [audio, setAudio] = useState<Blob | null>(null), [dur, setDur] = useState(0), [start, setStart] = useState(0), [aname, setAname] = useState("");

  const pick = (b: Blob, name: string) => {
    setAudio(b); setAname(name); setStart(0);
    const a = new Audio(URL.createObjectURL(b)); a.onloadedmetadata = () => setDur(a.duration);
  };
  const doGif = async () => {
    setBusy("gif"); setErr("");
    try { const r = await makeGif(frames, speed, boom); setGif({ url: URL.createObjectURL(r.blob), kb: Math.round(r.blob.size / 1024), note: `${r.w}px · ${r.colors} warna`, ext: "gif" }); }
    catch { setErr("Gagal membuat GIF."); }
    setBusy("");
  };
  const doVid = async () => {
    setBusy("vid"); setErr("");
    try { const r = await recordVideo(frames, speed, boom, audio ? { file: audio, start } : undefined); setVid({ url: URL.createObjectURL(r.blob), kb: Math.round(r.blob.size / 1024), note: audio ? "dengan audio" : "tanpa audio", ext: r.ext }); }
    catch { setErr("Browser ini belum mendukung perekaman video. Coba Chrome atau Edge terbaru."); }
    setBusy("");
  };
  return (
    <section className="card mt-6 text-left" aria-labelledby="exp">
      <h2 id="exp" className="text-xl font-extrabold">Ekspor</h2>
      <p className="text-sm text-mute">Memakai kecepatan {speed.toFixed(1)}× dan mode Boomerang yang sedang dipilih ({boom ? "aktif" : "mati"}).</p>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h3 className="font-extrabold">GIF (tanpa suara)</h3>
          <button className="btn" onClick={doGif} disabled={!!busy}>{busy === "gif" ? "Memproses…" : "Buat GIF (target ≤ 2 MB)"}</button>
          {gif && <div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={gif.url} alt="Hasil GIF" className="max-h-48 rounded-xl" /><p className="my-2 text-sm">{gif.kb} KB · {gif.note}</p><button className="btn btn-soft" onClick={() => download(gif.url, "peekaflip.gif")}>Unduh GIF</button></div>}
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="font-extrabold">Video + audio</h3>
          {AUDIO_PRESETS.length > 0 && (
            <select aria-label="Preset lagu" className="min-h-[44px] rounded-xl border-2 border-[#d9d4f5] px-2" defaultValue=""
              onChange={async (e) => { if (!e.target.value) return; const p = AUDIO_PRESETS[+e.target.value]; pick(await (await fetch(p.src)).blob(), p.label); }}>
              <option value="">Pilih preset lagu</option>{AUDIO_PRESETS.map((p, k) => <option key={p.src} value={k}>{p.label}</option>)}
            </select>
          )}
          <label htmlFor="aud" className="label">Atau unggah lagu (MP3)</label>
          <input id="aud" type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f, f.name); }} />
          {audio && dur > 0 && <div><label htmlFor="trim" className="label">Audio Trimmer: mulai detik <span className="text-brand">{start.toFixed(1)}</span> dari {dur.toFixed(0)} · {aname}</label>
            <input id="trim" type="range" min={0} max={Math.max(0, dur - 1)} step={0.1} value={start} onChange={(e) => setStart(+e.target.value)} /></div>}
          <button className="btn" onClick={doVid} disabled={!!busy}>{busy === "vid" ? "Merekam…" : "Rekam MP4/WebM"}</button>
          {vid && <div><video src={vid.url} controls className="max-h-48 rounded-xl" /><p className="my-2 text-sm">{vid.kb} KB · {vid.ext.toUpperCase()} · {vid.note}</p><button className="btn btn-soft" onClick={() => download(vid.url, `peekaflip.${vid.ext}`)}>Unduh video</button></div>}
        </div>
      </div>
      {err && <p role="alert" className="mt-3 text-sm font-bold text-red-700">{err}</p>}
    </section>
  );
}
