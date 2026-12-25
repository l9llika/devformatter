import { diffLines, type Change } from "diff";
import { parseJson, sortJsonKeys } from "../json/format";

export type DiffMode = "text" | "json";

export type DiffLineType = "equal" | "added" | "removed";

export interface DiffLine {
  type: DiffLineType;
  text: string;
}

export type DiffResult =
  | { ok: true; lines: DiffLine[]; added: number; removed: number; equal: number }
  | { ok: false; error: { side: "a" | "b"; message: string; line: number; column: number } };

export interface WorkerRequest {
  id: number;
  inputA: string;
  inputB: string;
  mode: DiffMode;
  sortKeys?: boolean;
}

export interface WorkerResponse {
  id: number;
  result: DiffResult;
}

function normalizeJson(
  input: string,
  sortKeys: boolean,
): { ok: true; value: string } | { ok: false; error: { message: string; line: number; column: number } } {
  const parsed = parseJson(input);
  if (!parsed.ok) {
    return { ok: false, error: { message: parsed.error.message, line: parsed.error.line, column: parsed.error.column } };
  }
  const data = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
  return { ok: true, value: JSON.stringify(data, null, 2) };
}

function changesToLines(changes: Change[]): { lines: DiffLine[]; added: number; removed: number; equal: number } {
  const lines: DiffLine[] = [];
  let added = 0;
  let removed = 0;
  let equal = 0;

  for (const change of changes) {
    const type: DiffLineType = change.added ? "added" : change.removed ? "removed" : "equal";
    const parts = change.value.replace(/\n$/, "").split("\n");
    for (const text of parts) {
      lines.push({ type, text });
      if (type === "added") added++;
      else if (type === "removed") removed++;
      else equal++;
    }
  }

  return { lines, added, removed, equal };
}

function ensureTrailingNewline(text: string): string {
  return text && !text.endsWith("\n") ? `${text}\n` : text;
}

export function computeDiff(inputA: string, inputB: string, mode: DiffMode, sortKeys = false): DiffResult {
  let textA = inputA;
  let textB = inputB;

  if (mode === "json") {
    const normalizedA = normalizeJson(inputA, sortKeys);
    if (!normalizedA.ok) return { ok: false, error: { ...normalizedA.error, side: "a" } };
    const normalizedB = normalizeJson(inputB, sortKeys);
    if (!normalizedB.ok) return { ok: false, error: { ...normalizedB.error, side: "b" } };
    textA = normalizedA.value;
    textB = normalizedB.value;
  }

  const changes = diffLines(ensureTrailingNewline(textA), ensureTrailingNewline(textB));
  return { ok: true, ...changesToLines(changes) };
}

export function renderDiffText(lines: DiffLine[]): string {
  return lines.map((line) => `${line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}${line.text}`).join("\n");
}
