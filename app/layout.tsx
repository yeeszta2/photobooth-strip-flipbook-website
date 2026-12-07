import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { FramesProvider } from "@/components/FramesProvider";

export const metadata: Metadata = { title: "PeekAFlip | Web Photobooth & Digital Flipbook", description: "Ambil foto lewat kamera, susun photo strip, dan ubah jadi flipbook digital langsung di browser." };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <FramesProvider>
          <Nav />
          <main className="mx-auto max-w-5xl px-4 pb-16 pt-8">{children}</main>
        </FramesProvider>
        <footer className="pb-6 text-center text-xs text-mute">PeekAFlip · Kelompok 8 · Pemrosesan di browser, frame tidak dikirim ke server</footer>
      </body>
    </html>
  );
}
