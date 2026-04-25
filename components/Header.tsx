import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white/90 px-4 shadow-sm backdrop-blur sm:px-5">
      <Link
        href="/"
        aria-label="Canary トップページへ"
        className="flex items-center gap-2 rounded-lg outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-yellow-400"
      >
        <Image
          src="/apple-touch-icon.png"
          alt=""
          width={72}
          height={72}
          priority
          className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        />
        <div className="leading-tight">
          <h1 className="text-base font-bold tracking-wide text-gray-900 sm:text-lg">
            Canary
          </h1>
          <p className="hidden text-[10px] text-gray-500 sm:block">
            カナリア — 行政処分マップ
          </p>
        </div>
      </Link>
      <nav className="hidden gap-4 text-sm text-gray-600 sm:flex">
        <a href="#" className="hover:text-gray-900">About</a>
        <a href="#" className="hover:text-gray-900">Sources</a>
      </nav>
    </header>
  );
}
