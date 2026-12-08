import { NextResponse } from "next/server";
import { agnesChat } from "@/lib/agnes";
import { TOPIC_TYPES } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const TYPE_HINTS: Record<string, string> = {
  投訴信: "學生以個人或團體代表身份，就某次具體不滿事件（需有時間、地點、經過）向機構投訴。",
  覆投訴信: "學生以被投訴機構的客戶服務負責人身份，回覆一封投訴信；題目須提供投訴內容摘要，並說明調查結果（我方有錯或對方有誤會，二擇一）。",
  邀請函: "學生以機構／學會代表身份，邀請某位學者或嘉賓出席或擔任講者；須提供活動名稱、日期、地點、主題。",
  回覆邀請函: "學生以受邀者身份回覆一封邀請函；題目須提供來函摘要，並指明答應或婉拒及原因。",
  新聞稿: "學生以機構公關人員身份，為某項活動、新政策或成果撰寫公關新聞稿；須提供充足的 5W1H 資料、負責人語錄素材、聯絡人資料。",
  建議書: "學生向上級或機構提出改善現況的建議書；須提供現況問題、背景數據與預算限制。",
  "調查/工作報告": "學生撰寫一份調查報告（附簡單統計數據）或工作報告（附工作成績與未來規劃）；須提供數據或工作項目素材。",
  求職信: "學生應徵某職位；須提供招聘來源、職位編號、公司背景與學生個人學歷／實習資料（虛構）。",
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const topicType = String(body?.topicType ?? "");
    if (!(TOPIC_TYPES as readonly string[]).includes(topicType)) {
      return NextResponse.json({ error: "無效的題型" }, { status: 400 });
    }

    const system = `你是香港大專院校中文系資深考評員，負責為「中文實用文」考試撰寫高難度、貼近真實職場與校園的情境題目。題目一律使用繁體中文。`;
    const user = `請為題型「${topicType}」設計一道全新的考試情境題。
題型要求：${TYPE_HINTS[topicType]}

輸出格式（純文字，不要 Markdown 符號如 # 或 **，不要任何前言、後記或解答）：
【背景資料】
（約 150–250 字：機構／事件／人物／時間／地點／數據等具體資料，須含足夠細節供學生引用；人名、機構名請虛構但合理，使用香港本地情境）
【發信身份】
（明確寫出學生在本題的身份、職銜、所屬機構，以及受文對象的姓名、職銜、身份，使學生能判斷應使用的提稱語、祝頌語、啟告語）
【任務目標】
（條列 3–4 點，說明須完成的內容要點與限制，例如須包含的資料、語氣要求）
【字數與格式】
（建議字數 500–700 字；寫明須採用的格式，例如書信式或章程式）

難度須具挑戰性：例如受文對象身份需要學生仔細判斷、或情境存在立場上的微妙之處。`;

    const question = await agnesChat(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      { temperature: 0.9, maxTokens: 1500 }
    );

    return NextResponse.json({ question });
  } catch (err) {
    const message = err instanceof Error ? err.message : "生成題目失敗";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
