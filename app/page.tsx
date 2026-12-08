"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, PenLine, ShieldCheck } from "lucide-react";
import { ADMIN_NAME, STUDENT_KEY } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STUDENT_KEY);
    if (saved) setName(saved);
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("請先輸入學生姓名");
      return;
    }
    localStorage.setItem(STUDENT_KEY, trimmed);
    router.push(trimmed.toLowerCase() === ADMIN_NAME ? "/admin" : "/exam");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-emerald-700/70 bg-[#fffdf3] shadow-xl">
        <div className="bg-emerald-700 px-6 py-8 text-center text-white">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
            <GraduationCap size={30} />
          </div>
          <h1 className="font-manuscript text-2xl font-bold tracking-widest">中文實用文模擬考場</h1>
          <p className="mt-2 text-sm text-emerald-100">香港大專級 · AI 智能批改系統</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
              學生姓名
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="請輸入你的姓名"
              autoFocus
              autoComplete="off"
              className="w-full rounded-lg border border-emerald-700/40 bg-white px-4 py-3 text-lg outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-600/30"
            />
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 py-3 text-lg font-semibold text-white shadow transition hover:bg-emerald-800 active:scale-[0.99]"
          >
            <PenLine size={20} />
            進入模擬考場
          </button>

          <ul className="space-y-1 rounded-lg bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
            <li>· 8 大實用文類，AI 即時生成高難度情境題</li>
            <li>· 標準原稿紙作答，交卷後即時批改並標註格式錯誤</li>
            <li className="flex items-center gap-1 text-emerald-700/80">
              <ShieldCheck size={12} /> 老師請以 admin 登入後台
            </li>
          </ul>
        </form>
      </div>
    </main>
  );
}
