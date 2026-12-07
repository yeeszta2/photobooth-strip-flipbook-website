import Link from "next/link";

const FEATURES = [
  ["Kamera & burst", "Countdown 3-2-1, lalu 8, 12, atau 16 frame berurutan dengan onion skinning sebagai panduan pose."],
  ["Photo strip", "Empat foto otomatis tersusun: 1×4, 2×2, atau polaroid, lengkap dengan filter warna."],
  ["Digital flipbook", "Geser untuk scrubbing, boomerang, kecepatan 0,5×–2×, dan balik halaman 3D."],
  ["Ekspor ringan", "GIF dengan kompresi adaptif ≤ 2 MB, video MP4/WebM dengan lagu pilihan."],
];
const STEPS = ["Izinkan kamera", "Pilih mode", "Ambil foto", "Edit dan unduh"];

export default function Home() {
  return (
    <>
      <section className="grid items-center gap-10 py-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-brand">WEB PHOTOBOOTH &amp; DIGITAL FLIPBOOK</p>
          <h1 className="mt-3 text-5xl font-extrabold leading-[1.05] sm:text-6xl">Ambil momen.<br /><span className="text-brand">Jadikan bergerak.</span></h1>
          <p className="mt-5 max-w-md text-mute">Photobooth di browser tanpa instal aplikasi. Fotomu diproses di perangkatmu sendiri.</p>
          <Link href="/mode" className="btn mt-8 !px-8 shadow-lg shadow-brand/30">Mulai Foto</Link>
        </div>
        <div className="relative mx-auto h-72 w-64" aria-hidden="true">
          <div className="absolute inset-0 rotate-6 rounded-3xl bg-pink-300" /><div className="absolute inset-0 -rotate-6 rounded-3xl bg-sky-200" />
          <div className="absolute inset-0 grid place-items-center rounded-3xl bg-white text-center shadow-xl"><div><div className="mx-auto mb-3 h-8 w-8 rounded-full border-[6px] border-brand" /><b className="text-xl">16 Frames</b><p className="text-xs text-mute">One little moment</p></div></div>
        </div>
      </section>
      <section aria-labelledby="fitur" className="py-8">
        <h2 id="fitur" className="mb-5 text-3xl font-extrabold">Fitur utama</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{FEATURES.map(([t, d]) => <div key={t} className="card"><h3 className="mb-2 text-lg font-extrabold">{t}</h3><p className="text-sm text-mute">{d}</p></div>)}</div>
      </section>
      <section aria-labelledby="cara" className="py-8">
        <h2 id="cara" className="mb-5 text-3xl font-extrabold">Cara kerja</h2>
        <ol className="grid gap-4 sm:grid-cols-4">{STEPS.map((s, k) => <li key={s}><b className="text-4xl text-brand">{k + 1}</b><p className="text-mute">{s}</p></li>)}</ol>
      </section>
      <section className="card my-8 bg-dark !p-8 text-white"><h2 className="text-2xl font-extrabold">Privasi dulu.</h2><p className="mt-2 max-w-xl text-white/80">Kamera hanya aktif saat sesi berjalan dan dimatikan setelahnya. Tersedia filter blur privasi untuk menyamarkan wajah.</p></section>
    </>
  );
}
