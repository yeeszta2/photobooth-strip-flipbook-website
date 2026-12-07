"use client";
import { useRouter } from "next/navigation";
import { useFrames, type Mode } from "src/components/FramesProvider.tsx";

export default function ModePage() {
  const { setMode } = useFrames(), router = useRouter();
  const pick = (m: Mode) => { setMode(m); router.push("/camera"); };
  return (
    <div className="text-center">
      <p className="text-xs font-extrabold tracking-widest text-brand">LANGKAH 1</p>
      <h1 className="text-4xl font-extrabold">Pilih mode</h1>
      <p className="mt-2 text-mute">Pilih pengalaman yang ingin dibuat.</p>
      <div className="mx-auto mt-8 grid max-w-2xl gap-5 sm:grid-cols-2">
        <button onClick={() => pick("strip")} className="card flex min-h-[220px] flex-col items-center justify-center gap-4 border-2 border-transparent hover:border-brand focus-visible:border-brand">
          <span className="flex gap-2" aria-hidden="true">{[0, 1, 2, 3].map((k) => <span key={k} className="h-9 w-6 rounded border-2 border-pink-500" />)}</span>
          <b className="text-xl">Photo Strip</b><span className="text-sm text-mute">4 foto dengan countdown, filter, dan layout</span>
        </button>
        <button onClick={() => pick("flipbook")} className="card flex min-h-[220px] flex-col items-center justify-center gap-4 border-2 border-transparent hover:border-brand focus-visible:border-brand">
          <span className="flex gap-2" aria-hidden="true">{[0, 1, 2].map((k) => <span key={k} className="h-8 w-10 -skew-x-12 rounded border-2 border-brand" />)}</span>
          <b className="text-xl">Digital Flipbook</b><span className="text-sm text-mute">Burst 16 frame, onion skin, scrubbing, buku 3D</span>
        </button>
      </div>
    </div>
  );
}
