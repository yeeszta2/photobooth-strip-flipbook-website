"use client";
import { useEffect, useRef, useState } from "react";
import { useFrames } from "./FramesProvider";
import CaptionInput from "./CaptionInput";
import { applyFilter, FILTERS, FilterId } from "@/lib/filters";
import { loadImages, download } from "@/lib/export";

const LAYOUTS = [{ id: "1x4", label: "1×4 Vertikal" }, { id: "2x2", label: "2×2 Grid" }, { id: "polaroid", label: "Polaroid" }] as const;
const BGS = ["#FFFFFF", "#1A1A2E", "#6C4DF5", "#F6C6D8"];

export default function StripEditor({ frames }: { frames: string[] }) {
  const { caption } = useFrames();
  const cv = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<(typeof LAYOUTS)[number]["id"]>("1x4"), [filter, setFilter] = useState<FilterId>("none"), [bg, setBg] = useState(BGS[0]);
  const [info, setInfo] = useState("");

  useEffect(() => {
    let dead = false;
    loadImages(frames).then((imgs) => {
      const c = cv.current; if (dead || !c) return;
      const pad = 28, cw = 480, ch = 360, pol = layout === "polaroid", capH = 90;
      const cols = layout === "1x4" ? 1 : 2, rows = layout === "1x4" ? 4 : 2, cellW = cw + (pol ? 48 : 0), cellH = ch + (pol ? 96 : 0);
      c.width = cols * cellW + (cols + 1) * pad; c.height = rows * cellH + (rows + 1) * pad + capH;
      const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      const t = document.createElement("canvas"); t.width = cw; t.height = ch; const tg = t.getContext("2d", { willReadFrequently: true })!;
      imgs.slice(0, 4).forEach((im, k) => {
        const x = pad + (k % cols) * (cellW + pad), y = pad + Math.floor(k / cols) * (cellH + pad);
        if (pol) { g.save(); g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = 16; g.fillStyle = "#fff"; g.fillRect(x, y, cellW, cellH); g.restore(); }
        tg.drawImage(im, 0, 0, cw, ch); applyFilter(tg, cw, ch, filter);
        g.drawImage(t, x + (pol ? 24 : 0), y + (pol ? 24 : 0));
      });
      g.fillStyle = bg === "#1A1A2E" || bg === "#6C4DF5" ? "#fff" : "#1A1A2E"; g.font = "700 38px system-ui, sans-serif"; g.textAlign = "center";
      g.fillText(caption, c.width / 2, c.height - capH / 2 + 12, c.width - 2 * pad);
    });
    return () => { dead = true; };
  }, [frames, layout, filter, bg, caption]);

  const save = (type: "image/png" | "image/jpeg") => cv.current!.toBlob((b) => {
    if (!b) return; setInfo(`${type === "image/png" ? "PNG" : "JPG"} · ${(b.size / 1024).toFixed(0)} KB`);
    download(URL.createObjectURL(b), `peekaflip-strip.${type === "image/png" ? "png" : "jpg"}`);
  }, type, 0.92);

  return (
    <div className="grid gap-4 text-left md:grid-cols-[1fr_260px]">
      <div className="card flex justify-center bg-dark"><canvas ref={cv} aria-label="Pratinjau photo strip" className="h-auto max-h-[70vh] w-auto max-w-full rounded-lg" /></div>
      <aside className="card flex flex-col gap-3">
        <span className="label">Layout</span>
        <div className="flex flex-wrap gap-2">{LAYOUTS.map((l) => <button key={l.id} className="btn btn-soft !min-h-[44px] !px-3" aria-pressed={layout === l.id} onClick={() => setLayout(l.id)}>{l.label}</button>)}</div>
        <span className="label">Filter</span>
        <div className="flex flex-wrap gap-2">{FILTERS.map((f) => <button key={f.id} className="btn btn-soft !min-h-[44px] !px-3" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}</div>
        <span className="label">Warna latar</span>
        <div className="flex gap-2">{BGS.map((c) => <button key={c} aria-label={`Latar ${c}`} aria-pressed={bg === c} onClick={() => setBg(c)} className={`h-11 w-11 rounded-full border-2 ${bg === c ? "border-brand outline outline-2 outline-ink" : "border-ink/20"}`} style={{ background: c }} />)}</div>
        <CaptionInput />
        <div className="grid grid-cols-2 gap-2"><button className="btn" onClick={() => save("image/png")}>Unduh PNG</button><button className="btn btn-soft" onClick={() => save("image/jpeg")}>Unduh JPG</button></div>
        {info && <p className="text-xs text-mute" aria-live="polite">{info}</p>}
      </aside>
    </div>
  );
}
