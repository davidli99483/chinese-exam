import type { FormatError } from "./types";

export interface Range {
  start: number;
  end: number; // exclusive
  errorIndex: number;
}

export type Segment =
  | { type: "plain"; text: string }
  | { type: "error"; text: string; errorIndex: number };

function overlaps(ranges: Range[], start: number, end: number) {
  return ranges.some((r) => start < r.end && end > r.start);
}

/** 以「忽略空白」方式搜尋：回傳在原文中的 [start,end) 範圍列表 */
function findLoose(essay: string, needle: string): Array<[number, number]> {
  const stripped: string[] = [];
  const map: number[] = [];
  for (let i = 0; i < essay.length; i++) {
    if (!/\s/.test(essay[i])) {
      stripped.push(essay[i]);
      map.push(i);
    }
  }
  const hay = stripped.join("");
  const n = needle.replace(/\s+/g, "");
  if (!n) return [];
  const out: Array<[number, number]> = [];
  let from = 0;
  while (true) {
    const idx = hay.indexOf(n, from);
    if (idx === -1) break;
    out.push([map[idx], map[idx + n.length - 1] + 1]);
    from = idx + 1;
  }
  return out;
}

/** 在作答內容中定位每個 format_error.text；找不到者列入 unmatched */
export function locateErrors(essay: string, errors: FormatError[]) {
  const ranges: Range[] = [];
  const unmatched: number[] = [];

  errors.forEach((err, errorIndex) => {
    const text = err.text.trim();
    let placed = false;
    if (text) {
      // 1. 精確比對
      let from = 0;
      while (!placed) {
        const idx = essay.indexOf(text, from);
        if (idx === -1) break;
        if (!overlaps(ranges, idx, idx + text.length)) {
          ranges.push({ start: idx, end: idx + text.length, errorIndex });
          placed = true;
        }
        from = idx + 1;
      }
      // 2. 忽略空白／換行比對
      if (!placed) {
        for (const [s, e] of findLoose(essay, text)) {
          if (!overlaps(ranges, s, e)) {
            ranges.push({ start: s, end: e, errorIndex });
            placed = true;
            break;
          }
        }
      }
    }
    if (!placed) unmatched.push(errorIndex);
  });

  ranges.sort((a, b) => a.start - b.start);
  return { ranges, unmatched };
}

export function buildSegments(essay: string, ranges: Range[]): Segment[] {
  const segs: Segment[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start > cursor) segs.push({ type: "plain", text: essay.slice(cursor, r.start) });
    segs.push({ type: "error", text: essay.slice(r.start, r.end), errorIndex: r.errorIndex });
    cursor = r.end;
  }
  if (cursor < essay.length) segs.push({ type: "plain", text: essay.slice(cursor) });
  return segs;
}
