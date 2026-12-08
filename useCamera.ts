"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { drawCover } from "./draw";

export function useCamera() {
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), grab = useRef<HTMLCanvasElement | null>(null);
  const [on, setOn] = useState(false), [err, setErr] = useState("");
  const stop = useCallback(() => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); }, []);
  useEffect(() => stop, [stop]);
  const start = useCallback(async () => {
    setErr("");
    if (!navigator.mediaDevices?.getUserMedia) { setErr("Kamera butuh HTTPS atau localhost, dan browser yang mendukung WebRTC."); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false });
      stream.current = s; video.current!.srcObject = s; await video.current!.play(); setOn(true);
    } catch (e) { setErr((e as DOMException).name === "NotAllowedError" ? "Izin kamera ditolak. Izinkan lewat ikon gembok di address bar, lalu coba lagi." : "Kamera tidak ditemukan atau sedang dipakai aplikasi lain."); }
  }, []);
  // Frame disimpan mirror (sama dengan live preview), dipotong 4:3
  const snap = useCallback(() => {
    const c = grab.current || (grab.current = document.createElement("canvas")); c.width = 640; c.height = 480;
    const g = c.getContext("2d")!; g.save(); g.translate(640, 0); g.scale(-1, 1); drawCover(g, video.current!, 0, 0, 640, 480); g.restore();
    return { url: c.toDataURL("image/jpeg", 0.85), canvas: c };
  }, []);
  return { video, on, err, start, stop, snap };
}
