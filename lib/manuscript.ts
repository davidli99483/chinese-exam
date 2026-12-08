export const COLS = 20;

export interface ManuscriptLayout {
  /** 每格內容；null = 空格，"\n" = 換行標記 */
  cells: Array<string | null>;
  /** posOf[offset] = 該 UTF-16 偏移量所在的格子位置（長度 = text.length + 1） */
  posOf: number[];
  /** 下一個可輸入的格子位置 */
  endPos: number;
  /** 實際字數（不含換行） */
  count: number;
}

export function layoutManuscript(text: string, cols = COLS): ManuscriptLayout {
  const cells: Array<string | null> = [];
  const posOf: number[] = new Array(text.length + 1).fill(0);
  let pos = 0;
  let count = 0;
  let prevWrapped = false; // 上一字剛好填滿一行 → 緊接的換行不再多空一行

  let offset = 0;
  for (const ch of text) {
    const len = ch.length;
    for (let k = 0; k < len; k++) posOf[offset + k] = pos;

    if (ch === "\n") {
      if (prevWrapped) {
        // 已自動換行，Enter 不再佔用新行
        posOf[offset] = pos;
      } else {
        cells[pos] = "\n";
        pos += cols - (pos % cols);
      }
      prevWrapped = false;
    } else if (ch === "\r") {
      // 忽略
    } else {
      cells[pos] = ch;
      pos += 1;
      count += 1;
      prevWrapped = pos % cols === 0;
    }
    offset += len;
  }
  posOf[text.length] = pos;
  return { cells, posOf, endPos: pos, count };
}

/** 由格子位置反查最接近的文字偏移量 */
export function offsetAtPos(posOf: number[], target: number): number {
  let best = 0;
  for (let i = 0; i < posOf.length; i++) {
    if (posOf[i] <= target) best = i;
    else break;
  }
  return best;
}
