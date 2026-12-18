"use client";

import type { EditorView } from "@codemirror/view";
import {
  ArrowLeftRight,
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Download,
  Eraser,
  FileUp,
  Minimize2,
  Play,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  XCircle,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDarkMode } from "@/hooks/use-dark-mode";
import type { IndentOption, JsonError } from "@/lib/json/format";
import { runJsonTask } from "@/lib/json/run-task";
import { ruPlural } from "@/lib/ru";

const CodeEditor = dynamic(() => import("./CodeEditor").then((mod) => mod.CodeEditor), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] items-center justify-center bg-slate-50 text-sm text-slate-400 dark:bg-slate-900/50 lg:min-h-[440px]">
      Загрузка редактора…
    </div>
  ),
});

const DRAFT_KEY = "devformatters:json-draft";
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const SAMPLE_JSON = `{
  "project": "DevFormatters",
  "version": 1,
  "private": true,
  "features": ["format", "minify", "validate", "fold"],
  "settings": {
    "indent": 2,
    "sortKeys": false
  },
  "tools": [
    { "name": "JSON Formatter", "ready": true },
    { "name": "YAML Converter", "ready": false }
  ],
  "author": null
}`;

type Notice = { type: "success"; text: string } | { type: "info"; text: string } | null;

export function JsonFormatterApp() {
  const dark = useDarkMode();
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState<IndentOption>("2");
  const [sortKeys, setSortKeys] = useState(false);
  const [error, setError] = useState<JsonError | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState<"input" | "output" | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputViewRef = useRef<EditorView | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setInput(saved);
    } catch {
      // localStorage может быть недоступен в приватном режиме
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (input) localStorage.setItem(DRAFT_KEY, input);
        else localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Игнорируем ошибки квоты и приватного режима
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const applyResult = useCallback((result: Awaited<ReturnType<typeof runJsonTask>>) => {
    if (result.ok && "output" in result) {
      setOutput(result.output);
      setError(null);
      setNotice({ type: "success", text: "Готово" });
    } else if (!result.ok) {
      setError(result.error);
      setNotice(null);
    }
  }, []);

  const handleFormat = useCallback(async () => {
    setIsProcessing(true);
    try {
      const result = await runJsonTask(input, "format", { indent, sortKeys });
      applyResult(result);
    } finally {
      setIsProcessing(false);
    }
  }, [input, indent, sortKeys, applyResult]);

  const handleMinify = useCallback(async () => {
    setIsProcessing(true);
    try {
      const result = await runJsonTask(input, "minify");
      applyResult(result);
    } finally {
      setIsProcessing(false);
    }
  }, [input, applyResult]);

  const handleValidate = useCallback(async () => {
    setIsProcessing(true);
    try {
      const result = await runJsonTask(input, "validate");
      if (result.ok && !("output" in result)) {
        setError(null);
        setNotice({ type: "success", text: "Валидный JSON" });
      } else if (!result.ok) {
        setError(result.error);
        setNotice(null);
      }
    } finally {
      setIsProcessing(false);
    }
  }, [input]);

  const handleCopy = async (text: string, pane: "input" | "output") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(pane);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopied(null), 2000);
    } catch {
      setNotice({ type: "info", text: "Не удалось скопировать — выделите текст вручную" });
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "formatted.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setError({
        message: `Файл слишком большой (${(file.size / 1024 / 1024).toFixed(1)} МБ). Максимальный размер — 25 МБ.`,
        line: 1,
        column: 1,
        offset: 0,
        length: 1,
      });
      return;
    }
    const text = await file.text();
    setInput(text);
    setError(null);
    setOutput("");
    setNotice({ type: "info", text: `Загружен файл ${file.name}` });
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setError(null);
    setNotice(null);
  };

  const handleSwap = () => {
    if (!output) return;
    setInput(output);
    setOutput("");
    setError(null);
    setNotice({ type: "info", text: "Результат перенесён в поле ввода" });
  };

  const handleShortcut = (event: React.KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void handleFormat();
    }
  };

  const outputLineCount = output ? output.split("\n").length : 0;
  const inputSizeKb = input ? (new Blob([input]).size / 1024).toFixed(1) : "0";

  return (
    <div onKeyDown={handleShortcut}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <fieldset className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950">
            <legend className="sr-only">Отступы</legend>
            {(["2", "4", "tab"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setIndent(option)}
                aria-pressed={indent === option}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  indent === option
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {option === "tab" ? "Таб" : `${option} пробела`}
              </button>
            ))}
          </fieldset>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(event) => setSortKeys(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
            />
            Сортировка ключей
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain"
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
              setInput(SAMPLE_JSON);
              setOutput("");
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

      <div className="grid gap-px border-x border-b border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800 lg:grid-cols-[1fr_auto_1fr]">
        <div
          className={`relative flex flex-col bg-white dark:bg-slate-950 ${isDragging ? "ring-2 ring-inset ring-indigo-500" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void loadFile(event.dataTransfer.files?.[0]);
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ввод JSON <span className="ml-2 normal-case tracking-normal text-slate-400">{inputSizeKb} КБ</span>
            </span>
            <button
              type="button"
              onClick={() => void handleCopy(input, "input")}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {copied === "input" ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              Копировать
            </button>
          </div>
          <div className="h-[340px] lg:h-[480px]">
            <CodeEditor
              value={input}
              onChange={(value) => {
                setInput(value);
                if (error) setError(null);
                if (notice) setNotice(null);
              }}
              dark={dark}
              error={error}
              ariaLabel="Редактор ввода JSON"
            />
          </div>
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400 dark:border-slate-900 dark:text-slate-500">
            Перетащите .json файл сюда или нажмите ⌘/Ctrl + Enter для форматирования
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 bg-slate-50 p-3 dark:bg-slate-900 lg:flex-col lg:px-4">
          <button
            type="button"
            onClick={() => void handleFormat()}
            disabled={isProcessing || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            title="Отформатировать JSON с выбранным отступом"
          >
            <WandSparkles className="h-4 w-4" />
            Форматировать
          </button>
          <button
            type="button"
            onClick={() => void handleMinify()}
            disabled={isProcessing || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            title="Сжать JSON в одну строку"
          >
            <Minimize2 className="h-4 w-4" />
            Минимизировать
          </button>
          <button
            type="button"
            onClick={() => void handleValidate()}
            disabled={isProcessing || !input.trim()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            title="Проверить синтаксис JSON"
          >
            <ShieldCheck className="h-4 w-4" />
            Проверить
          </button>
          <button
            type="button"
            onClick={handleSwap}
            disabled={!output}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            title="Перенести результат в поле ввода"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="lg:hidden">Во ввод</span>
          </button>
        </div>

        <div className="flex flex-col bg-white dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Результат {outputLineCount > 0 && (
                <span className="ml-2 normal-case tracking-normal text-slate-400">
                  {outputLineCount} {ruPlural(outputLineCount, "строка", "строки", "строк")}
                </span>
              )}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => outputViewRef.current && import("@codemirror/language").then(({ foldAll }) => foldAll(outputViewRef.current!))}
                disabled={!output}
                className="text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
                title="Свернуть все блоки"
                aria-label="Свернуть все блоки"
              >
                <ChevronsDownUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => outputViewRef.current && import("@codemirror/language").then(({ unfoldAll }) => unfoldAll(outputViewRef.current!))}
                disabled={!output}
                className="text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
                title="Развернуть все блоки"
                aria-label="Развернуть все блоки"
              >
                <ChevronsUpDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleCopy(output, "output")}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                {copied === "output" ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                Копировать
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-indigo-400"
              >
                <Download className="h-3.5 w-3.5" />
                Сохранить
              </button>
            </div>
          </div>
          <div className="h-[340px] lg:h-[480px]">
            {output ? (
              <CodeEditor
                value={output}
                readOnly
                dark={dark}
                ariaLabel="Просмотр результата JSON"
                onViewReady={(view) => {
                  outputViewRef.current = view;
                }}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
                <Play className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                <p className="max-w-xs text-sm text-slate-400 dark:text-slate-500">
                  Результат появится здесь. Нажмите «Форматировать» или «Минимизировать», чтобы обработать JSON.
                </p>
              </div>
            )}
          </div>
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400 dark:border-slate-900 dark:text-slate-500">
            Используйте стрелки в колонке номеров строк, чтобы сворачивать и разворачивать объекты и массивы
          </p>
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
              <strong>Невалидный JSON в строке {error.line}, столбце {error.column}:</strong> {error.message}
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
            <span>{notice?.text ?? "Вставьте JSON слева. Всё выполняется локально в браузере — данные никуда не отправляются."}</span>
          </>
        )}
      </div>
    </div>
  );
}
