"use client";
import { useRef, useState } from "react";
import { useFrames } from "./FramesProvider";
import CaptionInput from "./CaptionInput";

type F = { kind: "cover" | "end" | "blank" | "img"; u?: string };
function Face({ f, side, caption }: { f: F; side: string; caption: string }) {
  if (f.kind === "cover") return <div className={`face cover ${side}`}><b className="text-xs tracking-widest">PEEKAFLIP</b><p className="break-words text-center text-[clamp(20px,4vw,28px)] leading-tight">{caption}</p></div>;
  if (f.kind === "end") return <div className={`face end ${side}`}>Selesai</div>;
  return <div className={`face ${side}`} style={f.u ? { backgroundImage: `url(${f.u})` } : undefined} />;
}

export default function FlipBook3D({ frames }: { frames: string[] }) {
  const { caption } = useFrames();
  const faces: F[] = [{ kind: "cover" }, ...frames.map((u) => ({ kind: "img" as const, u })), { kind: "end" }];
  if (faces.length % 2) faces.splice(faces.length - 1, 0, { kind: "blank" });
  const L = faces.length / 2, [page, setPage] = useState(0), x0 = useRef<number | null>(null);
  const go = (p: number) => setPage(Math.max(0, Math.min(L, p)));
  const shift = page === 0 ? "-25%" : page === L ? "25%" : "0";
  return (
    <div>
      <div className="stage3d" onPointerDown={(e) => { x0.current = e.clientX; }} onPointerCancel={() => { x0.current = null; }}
        onPointerUp={(e) => {
          if (x0.current === null) return; const dx = e.clientX - x0.current; x0.current = null;
          if (dx < -40) go(page + 1); else if (dx > 40) go(page - 1);
          else if (Math.abs(dx) < 10) { const r = e.currentTarget.getBoundingClientRect(); go(e.clientX > r.left + r.width / 2 ? page + 1 : page - 1); }
        }}>
        <div className="bookwrap" style={{ transform: `translateX(${shift})` }}>
          <div className="book">
            {Array.from({ length: L }, (_, k) => (
              <div key={k} className={`leaf ${k < page ? "flipped" : ""}`} style={{ zIndex: k < page ? k + 1 : 100 - k }}>
                <Face f={faces[2 * k]} side="front" caption={caption} /><Face f={faces[2 * k + 1]} side="back" caption={caption} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="my-4 flex items-center justify-center gap-4">
        <button className="btn btn-soft" onClick={() => go(page - 1)} disabled={page === 0}>Sebelumnya</button>
        <span className="min-w-24 text-center text-sm font-extrabold" aria-live="polite">{page === 0 ? "Sampul" : page === L ? "Akhir" : `Lembar ${page}/${L - 1}`}</span>
        <button className="btn" onClick={() => go(page + 1)} disabled={page === L}>Berikutnya</button>
      </div>
      <CaptionInput />
    </div>
  );
}
