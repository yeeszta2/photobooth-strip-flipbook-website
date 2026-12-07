"use client";
import { useState } from "react";
import Link from "next/link";
import { useFrames } from "@/components/FramesProvider";
import FlipPlayer from "@/components/FlipPlayer";
import FlipBook3D from "@/components/FlipBook3D";
import StripEditor from "@/components/StripEditor";
import ExportPanel from "@/components/ExportPanel";

export default function PreviewPage() {
  const { mode, frames } = useFrames();
  const [tab, setTab] = useState<"p" | "b">("p"), [speed, setSpeed] = useState(1), [boom, setBoom] = useState(false);
  if (!frames.length) return <div className="card mx-auto max-w-md text-center"><p className="mb-4 font-bold">Belum ada foto. Ambil foto dulu.</p><Link href="/mode" className="btn">Pilih mode</Link></div>;
  const strip = mode === "strip";
  return (
    <div className="text-center">
      <h1 className="text-4xl font-extrabold">{strip ? "Photo Strip" : "Flipbook Preview"}</h1>
      <p className="mb-5 mt-1 text-mute">{strip ? "Atur layout, filter, dan caption, lalu unduh." : "Geser pada foto untuk scrubbing, atau balik halamannya."}</p>
      {strip ? <StripEditor frames={frames} /> : <>
        <div role="tablist" aria-label="Mode tampilan" className="mb-5 inline-flex gap-1 rounded-full bg-white p-1 shadow">
          {([["p", "Pemutar"], ["b", "Buku 3D"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[44px] rounded-full px-5 text-sm font-bold ${tab === k ? "bg-brand text-white" : "text-mute"}`}>{l}</button>)}
        </div>
        {tab === "p" ? <FlipPlayer frames={frames} speed={speed} setSpeed={setSpeed} boom={boom} setBoom={setBoom} /> : <FlipBook3D frames={frames} />}
        <ExportPanel frames={frames} speed={speed} boom={boom} />
      </>}
      <Link href="/camera" className="btn btn-soft mt-6">Ambil Ulang</Link>
    </div>
  );
}
