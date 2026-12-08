import { BookOpenCheck, CheckCircle2 } from "lucide-react";
import type { FormatError } from "@/lib/types";

export function scoreColor(score: number) {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  return "text-red-600";
}

export function ScoreCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "red" | "blue" | "violet";
}) {
  const tones = {
    red: "border-red-200 bg-red-50 text-red-600",
    blue: "border-blue-200 bg-blue-50 text-blue-600",
    violet: "border-violet-200 bg-violet-50 text-violet-600",
  } as const;
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center ${tones[tone]}`}>
      <div className="text-xs text-gray-600">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-[11px] text-gray-500">{sub}</div>
    </div>
  );
}

export function ErrorList({ errors, unmatched }: { errors: FormatError[]; unmatched: number[] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
        <BookOpenCheck size={18} className="text-red-600" /> 格式扣分明細（{errors.length}）
      </h3>
      {errors.length === 0 ? (
        <p className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 size={18} /> 沒有發現格式錯誤，做得好！
        </p>
      ) : (
        <ol className="space-y-3">
          {errors.map((e, i) => (
            <li key={i} className="rounded-lg border border-red-100 bg-red-50/60 p-3">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="font-manuscript rounded bg-yellow-200 px-1.5 py-0.5 text-sm">{e.text}</span>
                <span className="text-xs font-bold text-red-600">-{e.deduction}</span>
                {unmatched.includes(i) && (
                  <span className="text-xs text-gray-400">（原文中未能定位，可能為缺漏類錯誤）</span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-gray-700">{e.reason}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
