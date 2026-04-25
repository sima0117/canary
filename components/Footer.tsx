import { FiExternalLink } from "react-icons/fi";

const DISCLAIMER =
  "このサービスは、国税庁法人番号システムWeb-API機能等を利用して取得した行政の公表情報をもとに作成していますが、サービスの内容は国税庁や各省庁によって保証されたものではありません。";

const CORRECTION_FORM_URL = "https://forms.gle/VznoyYLVrNFSDnDo7";

export default function Footer() {
  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-3">
      <div className="pointer-events-auto mx-auto flex max-w-5xl flex-col gap-1.5 rounded-xl border border-white/60 bg-white/80 px-4 py-2 text-xs text-gray-600 shadow-md backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="leading-relaxed">{DISCLAIMER}</p>
        <a
          href={CORRECTION_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 self-end whitespace-nowrap font-medium text-yellow-800 hover:text-yellow-900 hover:underline sm:self-auto"
        >
          掲載情報の訂正・削除依頼
          <FiExternalLink size={12} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
