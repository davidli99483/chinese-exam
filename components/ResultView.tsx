"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, MessageSquareText } from "lucide-react";
import type { GradeResult } from "@/lib/types";
import { buildSegments, locateErrors } from "@/lib/highlight";
import { ErrorList, ScoreCard, scoreColor } from "./ResultParts";

interface Props {
  essay: string;
  result: GradeResult;
}

interface TipState {
  index: number;
  x: number;
  y: number;
  below: boolean;
}

export default function ResultView({ essay, result }: Props) {
  const [tip, setTip] = useState<TipState | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);

  const { segments, unmatched } = useMemo(() => {
    const { ranges, unmatched } = locateErrors(essay, result.format_errors);
    return { segments: buildSegments(essay, ranges), unmatched };
  }, [essay, result.format_errors]);

  function showTip(el: HTMLElement, index: number) {
    const r = el.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 170, Math.max(170, r.left + r.width / 2));
    const below = r.top < 180;
    setTip({ index, x, y: below ? r.bottom + 8 : r.top - 8, below });
  }

  const activeError = tip ? result.format_errors[tip.index] : null;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-emerald-700/60 bg-white p-5 text-center shadow">
          <div className="text-sm text-gray-500">總分</div>
          <div className={`text-6xl font-bold ${scoreColor(result.score)}`}>{result.score}</div>
          <div className="text-xs text-gray-400">滿分 100</div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <ScoreCard label="格式扣分" value={`-${result.format_deductions}`} sub={`${result.format_errors.length} 處錯誤 × 5 分`} tone="red" />
          <ScoreCard label="內容與結構" value={`${result.content_score}`} sub="/ 40" tone="blue" />
          <ScoreCard label="語氣與用詞" value={`${result.language_score}`} sub="/ 20" tone="violet" />
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-2 flex items-center gap-2 font-bold text-gray-800">
          <MessageSquareText size={18} className="text-emerald-700" /> 老師總評語
        </h3>
        <p className="whitespace-pre-wrap leading-relaxed text-gray-700">{result.summary_feedback || "（無）"}</p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-1 flex items-center gap-2 font-bold text-gray-800">
          <AlertTriangle size={18} className="text-red-600" /> 作答內容與格式錯誤標註
        </h3>
        <p className="mb-3 text-xs text-gray-500">將滑鼠移到（或點擊）黃色標註處，可查看扣分原因與正確寫法。</p>
        <div
          className="font-manuscript whitespace-pre-wrap break-words rounded-lg border border-amber-200 bg-[#fffdf3] p-4 text-lg leading-[2.2]"
          onMouseLeave={() => pinned === null && setTip(null)}
        >
          {segments.map((s, i) =>
            s.type === "plain" ? (
              <span key={i}>{s.text}</span>
            ) : (
              <mark
                key={i}
                tabIndex={0}
                onMouseEnter={(e) => pinned === null && showTip(e.currentTarget, s.errorIndex)}
                onFocus={(e) => showTip(e.currentTarget, s.errorIndex)}
                onClick={(e) => {
                  if (pinned === s.errorIndex) {
                    setPinned(null);
                    setTip(null);
                  } else {
                    setPinned(s.errorIndex);
                    showTip(e.currentTarget, s.errorIndex);
                  }
                }}
                className={`cursor-pointer rounded-sm border-b-2 border-red-500 px-0.5 text-gray-900 transition ${
                  tip?.index === s.errorIndex ? "bg-red-300" : "bg-yellow-300 hover:bg-yellow-400"
                }`}
              >
                {s.text}
                <sup className="ml-0.5 select-none text-[10px] font-bold text-red-700">{s.errorIndex + 1}</sup>
              </mark>
            )
          )}
        </div>
      </section>

      {tip && activeError && (
        <div
          className="pointer-events-none fixed z-[100] w-80 max-w-[90vw] rounded-lg bg-gray-900 p-3 text-sm text-white shadow-2xl"
          style={{
            left: tip.x,
            top: tip.y,
            transform: tip.below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
          }}
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="font-bold text-yellow-300">錯誤 {tip.index + 1}</span>
            <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold">扣 {activeError.deduction} 分</span>
          </div>
          <div className="mb-1 rounded bg-white/10 px-2 py-1 font-manuscript text-xs text-yellow-100">「{activeError.text}」</div>
          <p className="leading-relaxed text-gray-100">{activeError.reason}</p>
        </div>
      )}

      <ErrorList errors={result.format_errors} unmatched={unmatched} />

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="mb-2 font-bold text-gray-800">內容與修辭建議</h3>
        <p className="whitespace-pre-wrap leading-relaxed text-gray-700">{result.content_critique || "（無）"}</p>
      </section>
    </div>
  );
}
