"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, Loader2, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import SubmissionModal from "@/components/SubmissionModal";
import { ADMIN_NAME, STUDENT_KEY, type SubmissionRow } from "@/lib/types";

function scoreBadge(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 60) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export default function AdminPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<SubmissionRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/submissions?t=${Date.now()}`, {
        headers: { "x-admin-name": ADMIN_NAME },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "讀取失敗");
      setRows(data.submissions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "讀取失敗");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const name = localStorage.getItem(STUDENT_KEY)?.trim().toLowerCase();
    if (name !== ADMIN_NAME) {
      router.replace("/");
      return;
    }
    setAllowed(true);
    load();
  }, [router, load]);

  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  if (!allowed) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-900 px-5 py-3 text-white shadow">
        <div className="flex items-center gap-2 font-bold">
          <ShieldCheck size={20} className="text-emerald-400" /> 管理員後台 · 交卷記錄
        </div>
        <div className="flex items-center gap-2 text-sm">
          <button onClick={load} className="flex items-center gap-1 rounded bg-white/15 px-2 py-1 hover:bg-white/25">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> 重新整理
          </button>
          <button
            onClick={() => {
              localStorage.removeItem(STUDENT_KEY);
              router.push("/");
            }}
            className="flex items-center gap-1 rounded bg-white/15 px-2 py-1 hover:bg-white/25"
          >
            <LogOut size={14} /> 登出
          </button>
        </div>
      </header>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white shadow">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-gray-500">
            <Loader2 className="animate-spin" size={20} /> 載入中…
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-gray-500">目前沒有任何交卷記錄</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-4 py-3">學生姓名</th>
                <th className="px-4 py-3">題型</th>
                <th className="px-4 py-3">得分</th>
                <th className="px-4 py-3">提交時間</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} onClick={() => setSelected(r)} className="cursor-pointer border-t transition hover:bg-emerald-50">
                  <td className="px-4 py-3 font-semibold">{r.student_name}</td>
                  <td className="px-4 py-3">{r.topic_type}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 font-bold ${scoreBadge(r.score)}`}>{r.score}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(r.created_at).toLocaleString("zh-HK", { hour12: false })}</td>
                  <td className="px-4 py-3 text-right text-emerald-700">
                    <Eye size={16} className="inline" /> 查看
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && <SubmissionModal row={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
