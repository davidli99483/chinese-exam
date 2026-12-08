import { PenLine } from "lucide-react";

export default function GradingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-80 rounded-2xl bg-[#fffdf3] p-8 text-center shadow-2xl">
        <div className="relative mx-auto mb-4 h-16 w-28">
          <PenLine size={44} className="animate-pen absolute left-2 top-2 text-emerald-700" />
          <div className="absolute bottom-1 left-2 right-2 h-0.5 bg-emerald-700/40" />
        </div>
        <div className="font-manuscript text-xl font-bold text-emerald-800">AI 老師批改中…</div>
        <p className="mt-2 text-sm text-gray-600">正在對照評分準則逐項檢查格式、內容與用詞，請稍候約 20–60 秒。</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-emerald-100">
          <div className="h-full w-1/3 rounded-full bg-emerald-600" style={{ animation: "slide 1.2s ease-in-out infinite" }} />
        </div>
      </div>
      <style>{`@keyframes slide{0%{margin-left:-35%}100%{margin-left:100%}}`}</style>
    </div>
  );
}
