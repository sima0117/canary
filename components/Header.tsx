import { FaDove } from "react-icons/fa";

export default function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white/90 px-5 shadow-sm backdrop-blur">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-400 shadow-inner">
          <FaDove className="text-white" size={18} />
        </span>
        <div className="leading-tight">
          <h1 className="text-lg font-bold tracking-wide text-gray-900">
            Canary
          </h1>
          <p className="text-[10px] text-gray-500">カナリア — 行政処分マップ</p>
        </div>
      </div>
      <nav className="hidden gap-4 text-sm text-gray-600 sm:flex">
        <a href="#" className="hover:text-gray-900">About</a>
        <a href="#" className="hover:text-gray-900">Sources</a>
      </nav>
    </header>
  );
}
