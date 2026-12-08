export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** 呼叫 Agnes（OpenAI 相容格式）：POST ${AGNES_BASE_URL}/chat/completions */
export async function agnesChat(
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number } = {}
): Promise<string> {
  const baseUrl = process.env.AGNES_BASE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.AGNES_API_KEY;
  const model = process.env.AGNES_TEXT_MODEL;
  if (!baseUrl || !apiKey || !model) {
    throw new Error("伺服器未設定 AGNES_BASE_URL / AGNES_API_KEY / AGNES_TEXT_MODEL（請檢查 .env）");
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.7,
      ...(opts.maxTokens ? { max_tokens: opts.maxTokens } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(110_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Agnes API 錯誤 ${res.status}：${body.slice(0, 300)}`);
  }

  const data = await res.json();
  let content: unknown = data?.choices?.[0]?.message?.content;
  if (Array.isArray(content)) {
    content = content.map((p: { text?: string }) => p?.text ?? "").join("");
  }
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("Agnes API 回傳內容為空");
  }
  // 移除部分模型的思考區塊
  return content.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

/** 從模型輸出擷取 JSON（容忍 ```json 代碼框與前後多餘文字） */
export function extractJson(raw: string): unknown {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI 回傳內容不是有效的 JSON");
  }
  return JSON.parse(text.slice(start, end + 1));
}
