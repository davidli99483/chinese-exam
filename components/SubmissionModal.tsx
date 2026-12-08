"use client";

import { X } from "lucide-react";
import ResultView from "./ResultView";
import { rowToResult, type SubmissionRow } from "@/lib/types";

export default function SubmissionModal({ row, onClose }: { row: SubmissionRow; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4" onClick={onClose}>
      <div className="my-6 w-full max-w-4xl rounded-2xl bg-[#f4f1e8] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl bg-gray-900 px-5 py-3 text-white">
          <div>
            <span className="font-bold">{row.student_name}</span>
            <span className="ml-3 text-sm text-gray-300">
              {row.topic_type} · {new Date(row.created_at).toLocaleString("zh-HK", { hour12: false })}
            </span>
          </div>
          <button onClick={onClose} className="rounded p-1 hover:bg-white/20" aria-label="關閉">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-6 p-5">
          <section className="rounded-xl border-l-8 border-amber-500 bg-amber-50 p-5 shadow-sm">
            <h3 className="mb-2 font-bold text-amber-900">📋 完整題目</h3>
            <div className="whitespace-pre-wrap leading-relaxed text-gray-800">{row.prompt_question}</div>
          </section>
          <ResultView essay={row.essay_content} result={rowToResult(row)} />
        </div>
      </div>
    </div>
  );
}
