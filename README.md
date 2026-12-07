# PeekAFlip: Web Photobooth & Digital Flipbook

Next.js 14 + TypeScript + Tailwind. Semua pemrosesan foto terjadi di browser.

## Menjalankan
```bash
npm install
npm run dev
```
Buka http://localhost:3000 (kamera hanya jalan di localhost atau HTTPS). Di GitHub Codespaces, buka lewat tab PORTS.

Untuk versi produksi: `npm run build && npm start`.

## Halaman
| Rute | Isi |
|---|---|
| `/` | Landing page |
| `/mode` | Pilih Photo Strip atau Digital Flipbook |
| `/camera` | Izin kamera, countdown, burst 8/12/16 frame, onion skinning |
| `/preview` | Strip: layout, filter, caption, PNG/JPG. Flipbook: pemutar, scrubbing, boomerang, kecepatan 0,5-2x, buku 3D, GIF, video |

## Struktur
- `src/components/FlipPlayer.tsx`: pemutar kanvas, scrubbing (pointer events), boomerang, kecepatan
- `src/components/FlipBook3D.tsx`: balik halaman 3D (CSS), sampul dengan caption Unicode
- `src/components/StripEditor.tsx`: photo strip
- `src/lib/export.ts`: GIF (kompresi adaptif ≤ 2 MB) dan video MediaRecorder
- `src/lib/config.ts`: kecepatan dasar dan daftar preset lagu (`public/audio`)

## Belum ada
Stiker/doodle/rotoscoping, QR Code, dan pengujian lintas perangkat.
