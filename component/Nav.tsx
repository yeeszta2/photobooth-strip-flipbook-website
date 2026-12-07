import Link from "next/link";
export default function Nav() {
  return (
    <header className="flex items-center justify-between bg-white/70 px-4 py-3 sm:px-12">
      <Link href="/" className="flex items-center gap-2 font-extrabold">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand text-white">P</span>PeekAFlip
      </Link>
      <nav className="flex gap-5 text-sm font-bold text-mute">
        <Link href="/" className="px-1 py-3">Beranda</Link>
        <Link href="/camera" className="px-1 py-3">Kamera</Link>
      </nav>
    </header>
  );
}
