export const TOPIC_TYPES = [
  "投訴信",
  "覆投訴信",
  "邀請函",
  "回覆邀請函",
  "新聞稿",
  "建議書",
  "調查/工作報告",
  "求職信",
] as const;

export type TopicType = (typeof TOPIC_TYPES)[number];

export interface FormatError {
  text: string;
  reason: string;
  deduction: number;
}

export interface GradeResult {
  score: number;
  summary_feedback: string;
  format_deductions: number;
  content_score: number;
  language_score: number;
  format_errors: FormatError[];
  content_critique: string;
}

export interface SubmissionRow {
  id: string;
  student_name: string;
  topic_type: string;
  prompt_question: string;
  essay_content: string;
  score: number;
  feedback: unknown;
  format_errors: unknown;
  created_at: string;
}

export const STUDENT_KEY = "chines_student_name";
export const ADMIN_NAME = "admin";

function asObject(v: unknown): Record<string, unknown> {
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
    } catch {
      return { summary_feedback: v };
    }
  }
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

export function parseFormatErrors(v: unknown): FormatError[] {
  let arr: unknown = v;
  if (typeof arr === "string") {
    try {
      arr = JSON.parse(arr);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((e) => e && typeof e === "object")
    .map((e) => {
      const o = e as Record<string, unknown>;
      return {
        text: String(o.text ?? ""),
        reason: String(o.reason ?? ""),
        deduction: Number(o.deduction ?? 5) || 5,
      };
    })
    .filter((e) => e.text.trim().length > 0);
}

/** 將 Supabase 資料列還原成 GradeResult（容錯處理舊資料） */
export function rowToResult(row: SubmissionRow): GradeResult {
  const fb = asObject(row.feedback);
  const errors = parseFormatErrors(row.format_errors);
  return {
    score: Number(row.score) || 0,
    summary_feedback: String(fb.summary_feedback ?? ""),
    format_deductions: Number(fb.format_deductions ?? errors.reduce((s, e) => s + e.deduction, 0)),
    content_score: Number(fb.content_score ?? 0),
    language_score: Number(fb.language_score ?? 0),
    format_errors: errors,
    content_critique: String(fb.content_critique ?? ""),
  };
}
