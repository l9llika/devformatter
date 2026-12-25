"use client";

import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eraser,
  FileUp,
  GitCompare,
  Play,
  Sparkles,
  WandSparkles,
  XCircle,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDarkMode } from "@/hooks/use-dark-mode";
import { runDiffTask } from "@/lib/diff/run-task";
import { renderDiffText, type DiffLine, type DiffMode, type DiffResult } from "@/lib/diff/diff";

const CodeEditor = dynamic(() => import("../json-formatter/CodeEditor").then((mod) => mod.CodeEditor), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[260px] items-center justify-center bg-slate-50 text-sm text-slate-400 dark:bg-slate-900/50">
      Загрузка редактора…
    </div>
  ),
});

const DRAFT_KEY_A = "devformatters:diff-draft-a";
const DRAFT_KEY_B = "devformatters:diff-draft-b";
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const COLLAPSE_AFTER = 8;

const SAMPLE_A = `{
  "name": "DevFormatters",
  "version": 1,
  "features": ["format", "validate"],
  "private": true
}`;

const SAMPLE_B = `{
  "name": "DevFormatters",
  "version": 2,
  "features": ["format", "validate", "diff"],
  "private": true
}`;

type DiffError = Extract<DiffResult, { ok: false }>["error"];
type Notice = { type: "success"; text: string } | { type: "info"; text: string } | null;

type DiffItem = { kind: "line"; line: DiffLine } | { kind: "run"; lines: DiffLine[]; id: number };

function buildItems(lines: DiffLine[]): DiffItem[] {
  const items: DiffItem[] = [];
  let runStart = -1;
  let runId = 0;

  const flushRun = (end: number) => {
    if (runStart >= 0) {
      const run = lines.slice(runStart, end);
      if (run.length > COLLAPSE_AFTER) {
        items.push({ kind: "run", lines: run, id: runId++ });
      } else {
        for (const line of run) items.push({ kind: "line", line });
      }
      runStart = -1;
    }
  };

  lines.forEach((line, index) => {
    if (line.type === "equal") {
      if (runStart < 0) runStart = index;
    } else {
      flushRun(index);
      items.push({ kind: "line", line });
    }
  });
  flushRun(lines.length);

  return items;
}

function readDraft(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function DiffCheckerApp() {
  const dark = useDarkMode();
  const [inputA, setInputA] = useState(SAMPLE_A);
  const [inputB, setInputB] = useState(SAMPLE_B);
  const [mode, setMode] = useState<DiffMode>("json");
  const [sortKeys, setSortKeys] = useState(false);
  const [result, setResult] = useState<Extract<DiffResult, { ok: true }> | null>(null);
  const [error, setError] = useState<DiffError | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedRuns, setExpandedRuns] = useState<Set<number>>(new Set());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const items = useMemo(() => (result ? buildItems(result.lines) : []), [result]);

  useEffect(() => {
    const savedA = readDraft(DRAFT_KEY_A);
    const savedB = readDraft(DRAFT_KEY_B);
    if (savedA) setInputA(savedA);
    if (savedB) setInputB(savedB);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (inputA) localStorage.setItem(DRAFT_KEY_A, inputA);
        else localStorage.removeItem(DRAFT_KEY_A);
        if (inputB) localStorage.setItem(DRAFT_KEY_B, inputB);
        else localStorage.removeItem(DRAFT_KEY_B);
      } catch {
        // Игнорируем ошибки квоты и приватного режима
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [inputA, inputB]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const handleCompare = async () => {
    setIsProcessing(true);
    try {
      const diffResult = await runDiffTask(inputA, inputB, mode, { sortKeys });
      if (diffResult.ok) {
        setResult(diffResult);
        setError(null);
        setExpandedRuns(new Set());
        setNotice({
          type: "success",
          text:
            diffResult.added === 0 && diffResult.removed === 0
              ? "Различий не найдено — тексты идентичны"
              : `Найдено изменений: +${diffResult.added} / −${diffResult.removed}`,
        });
      } else {
        setResult(null);
        setError(diffResult.error);
        setNotice(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(renderDiffText(result.lines));
      setCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice({ type: "info", text: "Не удалось скопировать — выделите текст вручную" });
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([renderDiffText(result.lines)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "diff.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setError({
        side: "a",
        message: `Файл слишком большой (${(file.size / 1024 / 1024).toFixed(1)} МБ). Максимальный размер — 25 МБ.`,
        line: 1,
        column: 1,
      });
      return;
    }
    const text = await file.text();
    setInputA(text);
    setError(null);
    setNotice({ type: "info", text: `Загружен файл ${file.name} в левое поле` });
  };

  const handleClear = () => {
    setInputA("");
    setInputB("");
    setResult(null);
    setError(null);
    setNotice(null);
  };

  const handleSwap = () => {
    setInputA(inputB);
    setInputB(inputA);
    setResult(null);
    setError(null);
    setNotice({ type: "info", text: "Поля обменяны местами" });
  };

  const handleShortcut = (event: React.KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void handleCompare();
    }
  };

  const toggleRun = (id: number) => {
    setExpandedRuns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sizeA = inputA ? (new Blob([inputA]).size / 1024).toFixed(1) : "0";
  const sizeB = inputB ? (new Blob([inputB]).size / 1024).toFixed(1) : "0";

  return (
    <div onKeyDown={handleShortcut}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <fieldset className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950">
            <legend className="sr-only">Режим сравнения</legend>
            {(["json", "text"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                aria-pressed={mode === option}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  mode === option
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {option === "json" ? "JSON" : "Текст"}
              </button>
            ))}
          </fieldset>
          {mode === "json" && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(event) => setSortKeys(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
              />
              Сортировка ключей
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.yaml,.yml,.txt,text/plain"
            className="hidden"
            onChange={(event) => {
              void loadFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <FileUp className="h-4 w-4" />
            Открыть файл
          </button>
          <button
            type="button"
            onClick={() => {
              setInputA(SAMPLE_A);
              setInputB(SAMPLE_B);
              setResult(null);
              setError(null);
            }}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Пример
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Eraser className="h-4 w-4" />
            Очистить
          </button>
        </div>
      </div>

      <div className="grid gap-px border-x border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800 lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex flex-col bg-white dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {mode === "json" ? "JSON A" : "Текст A"} <span className="ml-2 normal-case tracking-normal text-slate-400">{sizeA} КБ</span>
            </span>
            <span className="text-xs font-medium text-slate-400">оригинал</span>
          </div>
          <div className="h-[280px] lg:h-[340px]">
            <CodeEditor
              value={inputA}
              onChange={(value) => {
                setInputA(value);
                if (error) setError(null);
              }}
              dark={dark}
              language={mode === "json" ? "json" : "plain"}
              ariaLabel="Редактор ввода A"
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 bg-slate-50 p-3 dark:bg-slate-900 lg:flex-col lg:px-4">
          <button
            type="button"
            onClick={() => void handleCompare()}
            disabled={isProcessing || !inputA.trim() || !inputB.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            title="Сравнить содержимое полей"
          >
            <GitCompare className="h-4 w-4" />
            Сравнить
          </button>
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            title="Поменять поля местами"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="lg:hidden">Обменять</span>
          </button>
        </div>

        <div className="flex flex-col bg-white dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {mode === "json" ? "JSON B" : "Текст B"} <span className="ml-2 normal-case tracking-normal text-slate-400">{sizeB} КБ</span>
            </span>
            <span className="text-xs font-medium text-slate-400">изменённый</span>
          </div>
          <div className="h-[280px] lg:h-[340px]">
            <CodeEditor
              value={inputB}
              onChange={(value) => {
                setInputB(value);
                if (error) setError(null);
              }}
              dark={dark}
              language={mode === "json" ? "json" : "plain"}
              ariaLabel="Редактор ввода B"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-b-2xl border border-t-0 border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Различия
            {result && (
              <span className="ml-2 normal-case tracking-normal">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">+{result.added}</span>
                <span className="text-slate-300 dark:text-slate-600"> / </span>
                <span className="font-semibold text-red-600 dark:text-red-400">−{result.removed}</span>
              </span>
            )}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!result}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              Копировать
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <Download className="h-3.5 w-3.5" />
              Сохранить
            </button>
          </div>
        </div>
        <div className="max-h-[360px] min-h-[160px] overflow-auto bg-white dark:bg-slate-950">
          {result ? (
            result.lines.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-400 dark:text-slate-500">Оба поля пустые.</p>
            ) : (
              <div className="font-mono text-xs leading-6">
                {items.map((item, index) =>
                  item.kind === "run" ? (
                    expandedRuns.has(item.id) ? (
                      <div key={index}>
                        <button
                          type="button"
                          onClick={() => toggleRun(item.id)}
                          className="flex w-full items-center gap-2 bg-slate-50 px-4 text-left text-slate-400 hover:text-slate-600 dark:bg-slate-900/60 dark:text-slate-500 dark:hover:text-slate-300"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                          Свернуть {item.lines.length} одинаковых строк
                        </button>
                        {item.lines.map((line, lineIndex) => (
                          <DiffRow key={`${index}-${lineIndex}`} line={line} />
                        ))}
                      </div>
                    ) : (
                      <button
                        key={index}
                        type="button"
                        onClick={() => toggleRun(item.id)}
                        className="flex w-full items-center gap-2 bg-slate-50 px-4 text-left text-slate-400 transition hover:text-slate-600 dark:bg-slate-900/60 dark:text-slate-500 dark:hover:text-slate-300"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                        … {item.lines.length} одинаковых строк
                      </button>
                    )
                  ) : (
                    <DiffRow key={index} line={item.line} />
                  ),
                )}
              </div>
            )
          ) : (
            <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-3 p-8 text-center">
              <Play className="h-8 w-8 text-slate-300 dark:text-slate-700" />
              <p className="max-w-xs text-sm text-slate-400 dark:text-slate-500">
                Результат сравнения появится здесь. Заполните оба поля и нажмите «Сравнить».
              </p>
            </div>
          )}
        </div>
      </div>

      <div
        aria-live="polite"
        data-testid="status-banner"
        className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
          error
            ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
            : notice?.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
        }`}
      >
        {error ? (
          <>
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Невалидный {mode === "json" ? "JSON" : "ввод"} в поле {error.side.toUpperCase()}, строка {error.line}, столбец {error.column}:</strong> {error.message}
            </span>
          </>
        ) : notice?.type === "success" ? (
          <>
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </>
        ) : (
          <>
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
            <span>{notice?.text ?? (mode === "json"
              ? "В JSON-режиме документы сначала приводятся к каноничному виду — различия в отступах и порядке ключей не считаются."
              : "В текстовом режиме сравниваются строки как есть. Всё выполняется локально в браузере.")}</span>
          </>
        )}
      </div>
    </div>
  );
}

function DiffRow({ line }: { line: DiffLine }) {
  const className =
    line.type === "added"
      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
      : line.type === "removed"
        ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
        : "text-slate-500 dark:text-slate-400";
  const marker = line.type === "added" ? "+" : line.type === "removed" ? "−" : " ";

  return (
    <div className={`flex ${className}`}>
      <span className="w-6 shrink-0 select-none text-center opacity-60">{marker}</span>
      <span className="whitespace-pre-wrap break-all">{line.text || " "}</span>
    </div>
  );
}
