"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, LogOut, PenLine, RotateCcw, Send } from "lucide-react";
import ManuscriptEditor, { type PaperTheme } from "@/components/ManuscriptEditor";
import ResultView from "@/components/ResultView";
import TopicPicker from "@/components/TopicPicker";
import GradingOverlay from "@/components/GradingOverlay";
import { layoutManuscript } from "@/lib/manuscript";
import { ADMIN_NAME, STUDENT_KEY, TOPIC_TYPES, type GradeResult } from "@/lib/types";

export default function ExamPage() {
  const router = useRouter();
  const [student, setStudent] = useState("");
  const [topic, setTopic] = useState<string>(TOPIC_TYPES[0]);
  const [question, setQuestion] = useState("");
  const [questionTopic, setQuestionTopic] = useState("");
  const [essay, setEssay] = useState("");
  const [theme, setTheme] = useState<PaperTheme>("green");
  const [generating, setGenerating] = useState(false);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [gradedEssay, setGradedEssay] = useState("");
  const [saveWarning, setSaveWarning] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const name = localStorage.getItem(STUDENT_KEY)?.trim();
    if (!name) {
      router.replace("/");
      return;
    }
    if (name.toLowerCase() === ADMIN_NAME) {
      router.replace("/admin");
      return;
    }
    setStudent(name);
  }, [router]);

  const wordCount = layoutManuscript(essay).count;

  async function generate() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicType: topic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "生成題目失敗");
      setQuestion(data.question);
      setQuestionTopic(topic);
      setEssay("");
      setResult(null);
      setSaveWarning("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成題目失敗");
    } finally {
      setGenerating(false);
    }
  }

  async function submit() {
    if (!question) return setError("請先生成題目");
    if (wordCount < 30) return setError("作答字數太少，請至少寫 30 字再交卷");
    if (!confirm(`確定交卷？目前共 ${wordCount} 字。`)) return;

    setGrading(true);
    setError("");
    setSaveWarning("");
    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentName: student, topicType: questionTopic, question, essay }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "批改失敗");
      setResult(data.result);
      setGradedEssay(essay);
      if (data.saved === false) setSaveWarning(`批改完成，但記錄未能存入資料庫：${data.saveError ?? "未知錯誤"}`);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "批改失敗");
    } finally {
      setGrading(false);
    }
  }

  function logout() {
    localStorage.removeItem(STUDENT_KEY);
    router.push("/");
  }

  function resetAll() {
    setQuestion("");
    setEssay("");
    setResult(null);
    setError("");
    setSaveWarning("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 pb-20">
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-white shadow">
        <div className="flex items-center gap-2">
          <PenLine size={20} />
          <span className="font-manuscript text-lg font-bold tracking-widest">中文實用文模擬考場</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span>考生：{student || "…"}</span>
          <button onClick={logout} className="flex items-center gap-1 rounded bg-white/15 px-2 py-1 hover:bg-white/25">
            <LogOut size={14} /> 登出
          </button>
        </div>
      </header>

      <TopicPicker
        topic={topic}
        onTopic={setTopic}
        onGenerate={generate}
        generating={generating}
        disabled={generating || grading}
        hasQuestion={!!question}
      />

      {question && (
        <section className="rounded-xl border-l-8 border-amber-500 bg-amber-50 p-5 shadow">
          <h2 className="mb-2 font-bold text-amber-900">📋 考試題目 · {questionTopic}</h2>
          <div className="whitespace-pre-wrap leading-relaxed text-gray-800">{question}</div>
        </section>
      )}

      {question && (
        <section className="rounded-xl bg-white p-5 shadow">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-bold text-gray-800">
              <PenLine size={18} className="text-emerald-700" /> 2. 原稿紙作答
            </h2>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex overflow-hidden rounded-lg border">
                {(["green", "red"] as const).map((th) => (
                  <button
                    key={th}
                    onClick={() => setTheme(th)}
                    className={`px-3 py-1 ${
                      theme === th ? (th === "green" ? "bg-emerald-600 text-white" : "bg-red-500 text-white") : "bg-white text-gray-600"
                    }`}
                  >
                    {th === "green" ? "綠格" : "紅格"}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-gray-900 px-3 py-1 font-bold text-white">
                字數：<span className="text-yellow-300">{wordCount}</span>
              </span>
            </div>
          </div>
          <p className="mb-3 text-xs text-gray-500">
            點擊稿紙即可輸入（支援中文輸入法）；一格一字，每行 20 格，Enter 換行。提稱語、祝頌語的空格請自行按空格鍵排版。
          </p>

          <ManuscriptEditor value={essay} onChange={setEssay} theme={theme} disabled={grading} />

          <button
            onClick={submit}
            disabled={grading || generating}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 py-3.5 text-lg font-bold text-white shadow transition hover:bg-emerald-800 disabled:opacity-60"
          >
            <Send size={20} /> 交卷並由 AI 老師評分
          </button>
        </section>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {result && (
        <div ref={resultRef} className="scroll-mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-manuscript text-2xl font-bold text-emerald-800">📝 批改結果</h2>
            <button
              onClick={resetAll}
              className="flex items-center gap-1 rounded-lg border-2 border-emerald-700 px-4 py-2 font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              <RotateCcw size={16} /> 再做一題
            </button>
          </div>
          {saveWarning ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" /> {saveWarning}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 size={16} /> 成績已儲存
            </div>
          )}
          <ResultView essay={gradedEssay} result={result} />
        </div>
      )}

      {grading && <GradingOverlay />}
    </div>
  );
}

