import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { ADMIN_NAME } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
};

export async function GET(req: Request) {
  if ((req.headers.get("x-admin-name") ?? "").trim().toLowerCase() !== ADMIN_NAME) {
    return NextResponse.json({ error: "沒有權限" }, { status: 403, headers: NO_CACHE_HEADERS });
  }
  try {
    const { data, error } = await getSupabase()
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return NextResponse.json({ submissions: data ?? [] }, { headers: NO_CACHE_HEADERS });
  } catch (err) {
    const message = err instanceof Error ? err.message : "讀取失敗";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_CACHE_HEADERS });
  }
}
