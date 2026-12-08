"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COLS, layoutManuscript, offsetAtPos } from "@/lib/manuscript";

export type PaperTheme = "green" | "red";

const CELL = 40;
const MIN_ROWS = 25; // 25 行 × 20 格 = 500 格

const THEMES: Record<PaperTheme, { line: string; guide: string; paper: string; caret: string }> = {
  green: { line: "#4f9d69", guide: "rgba(79,157,105,0.28)", paper: "#fbfff4", caret: "rgba(79,157,105,0.22)" },
  red: { line: "#d6584f", guide: "rgba(214,88,79,0.28)", paper: "#fffaf3", caret: "rgba(214,88,79,0.2)" },
};

interface Props {
  value: string;
  onChange: (v: string) => void;
  theme: PaperTheme;
  disabled?: boolean;
}

/**
 * 原稿紙編輯器：
 * 視覺層 = 20 格／行的 div 方格，一格一字；輸入層 = 隱形 textarea（支援中文輸入法）。
 */
export default function ManuscriptEditor({ value, onChange, theme, disabled }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const [caret, setCaret] = useState(0);
  const [focused, setFocused] = useState(false);
  const t = THEMES[theme];

  const layout = useMemo(() => layoutManuscript(value), [value]);
  const rows = Math.max(MIN_ROWS, Math.ceil((layout.endPos + 1) / COLS) + 1);
  const total = rows * COLS;
  const caretPos = layout.posOf[Math.min(caret, value.length)] ?? 0;

  function syncCaret() {
    const el = taRef.current;
    if (el) setCaret(el.selectionStart ?? 0);
  }

  // 內容外部被改變（例如重置）時，確保游標位置有效
  useEffect(() => {
    if (caret > value.length) setCaret(value.length);
  }, [value, caret]);

  function placeCaret(offset: number) {
    const el = taRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(offset, offset);
    setCaret(offset);
  }

  function handleGridMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    if (disabled) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const col = Math.min(COLS - 1, Math.max(0, Math.floor((e.clientX - rect.left) / CELL)));
    const row = Math.max(0, Math.floor((e.clientY - rect.top) / CELL));
    placeCaret(offsetAtPos(layout.posOf, row * COLS + col));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? -COLS : COLS;
      const target = Math.max(0, caretPos + delta);
      placeCaret(offsetAtPos(layout.posOf, target));
    }
  }

  const caretRow = Math.floor(caretPos / COLS);
  const caretCol = caretPos % COLS;

  return (
    <div className="overflow-x-auto pb-2">
      <div
        className="relative mx-auto select-none rounded-sm shadow-lg"
        style={{
          width: COLS * CELL + 2,
          border: `2px solid ${t.line}`,
          backgroundColor: t.paper,
          ["--guide" as string]: t.guide,
        }}
      >
        {/* 稿紙頂部 */}
        <div
          className="flex items-center justify-between px-3 text-xs"
          style={{ height: 24, color: t.line, borderBottom: `1px solid ${t.line}` }}
        >
          <span className="tracking-[0.4em]">中文原稿紙</span>
          <span>每行 {COLS} 格</span>
        </div>

        {/* 方格層 */}
        <div
          className="font-manuscript relative cursor-text"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
            gridAutoRows: `${CELL}px`,
            width: COLS * CELL,
          }}
          onMouseDown={handleGridMouseDown}
        >
          {Array.from({ length: total }, (_, i) => {
            const ch = layout.cells[i];
            const isCaret = i === caretPos && focused && !disabled;
            const isBreak = ch === "\n";
            return (
              <div
                key={i}
                className="cell-guide flex items-center justify-center whitespace-pre text-[26px] leading-none text-gray-900"
                style={{
                  width: CELL,
                  height: CELL,
                  borderRight: `1px solid ${t.line}`,
                  borderBottom: `1px solid ${t.line}`,
                  backgroundColor: isCaret ? t.caret : undefined,
                }}
              >
                {isBreak ? (
                  <span className="text-xs opacity-30" style={{ color: t.line }}>
                    ↵
                  </span>
                ) : (
                  ch ?? null
                )}
              </div>
            );
          })}

          {/* 游標 */}
          {focused && !disabled && (
            <div
              className="caret-blink pointer-events-none absolute"
              style={{
                left: caretCol * CELL + 1,
                top: caretRow * CELL + 6,
                width: 2,
                height: CELL - 12,
                backgroundColor: "#111",
              }}
            />
          )}

          {/* 隱形輸入層：定位在游標格，令輸入法候選窗貼近輸入位置 */}
          <textarea
            ref={taRef}
            value={value}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="作答區"
            onChange={(e) => {
              onChange(e.target.value);
              setCaret(e.target.selectionStart ?? 0);
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={syncCaret}
            onSelect={syncCaret}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="absolute resize-none overflow-hidden border-0 bg-transparent p-0 text-transparent outline-none"
            style={{
              left: caretCol * CELL,
              top: caretRow * CELL,
              width: CELL,
              height: CELL,
              caretColor: "transparent",
              fontSize: 26,
              opacity: 0.01,
            }}
          />
        </div>
      </div>
    </div>
  );
}
