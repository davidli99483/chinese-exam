import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { ADMIN_NAME } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if ((req.headers.get("x-admin-name") ?? "").trim().toLowerCase() !== ADMIN_NAME) {
    return NextResponse.json({ error: "沒有權限" }, { status: 403 });
  }
  try {
    const { data, error } = await getSupabase()
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return NextResponse.json({ submissions: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "讀取失敗";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
