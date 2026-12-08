import { createClient } from "@supabase/supabase-js";

/** 伺服器端使用的 Supabase client（API routes 內呼叫） */
export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("未設定 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY（請檢查 .env）");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
