import { FileText, Loader2, Sparkles } from "lucide-react";
import { TOPIC_TYPES } from "@/lib/types";

interface Props {
  topic: string;
  onTopic: (t: string) => void;
  onGenerate: () => void;
  generating: boolean;
  disabled: boolean;
  hasQuestion: boolean;
}

export default function TopicPicker({ topic, onTopic, onGenerate, generating, disabled, hasQuestion }: Props) {
  return (
    <section className="rounded-xl bg-white p-5 shadow">
      <h2 className="mb-3 flex items-center gap-2 font-bold text-gray-800">
        <FileText size={18} className="text-emerald-700" /> 1. 選擇題型
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TOPIC_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => onTopic(t)}
            disabled={disabled}
            className={`rounded-lg border-2 px-3 py-2.5 text-sm font-semibold transition ${
              topic === t
                ? "border-emerald-700 bg-emerald-700 text-white shadow"
                : "border-emerald-700/30 bg-emerald-50 text-emerald-900 hover:border-emerald-700/70"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <button
        onClick={onGenerate}
        disabled={disabled}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 py-3 font-bold text-white shadow transition hover:bg-amber-600 disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
        {generating ? "AI 出題中…" : hasQuestion ? "重新生成情境題目" : "生成情境題目"}
      </button>
    </section>
  );
}
