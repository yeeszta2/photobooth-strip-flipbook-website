"use client";
import { useFrames } from "./FramesProvider";
import { clampCaption, MAX_CAPTION } from "@/lib/caption";
export default function CaptionInput() {
  const { caption, setCaption } = useFrames();
  return (
    <div className="card mx-auto max-w-md text-left">
      <label htmlFor="cap" className="label">Caption <span className="text-brand">{clampCaption(caption).count}/{MAX_CAPTION}</span></label>
      <input id="cap" type="text" value={caption} autoComplete="off" onChange={(e) => setCaption(clampCaption(e.target.value).text)}
        className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#d9d4f5] px-3 text-base font-semibold" />
      <p className="mt-2 text-xs text-mute">Mendukung Unicode: huruf beraksen, emoji, dan aksara lain.</p>
    </div>
  );
}
