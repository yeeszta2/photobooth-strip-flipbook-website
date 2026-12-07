"use client";
import { createContext, useContext, useState, ReactNode } from "react";

export type Mode = "strip" | "flipbook";
type Ctx = { mode: Mode; setMode: (m: Mode) => void; frames: string[]; setFrames: (f: string[]) => void; caption: string; setCaption: (c: string) => void };
const C = createContext<Ctx | null>(null);

export function FramesProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("flipbook");
  const [frames, setFrames] = useState<string[]>([]);
  const [caption, setCaption] = useState("Momen Kita ✨");
  return <C.Provider value={{ mode, setMode, frames, setFrames, caption, setCaption }}>{children}</C.Provider>;
}
export function useFrames() { const c = useContext(C); if (!c) throw new Error("FramesProvider hilang"); return c; }
