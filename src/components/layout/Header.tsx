"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";
import { FeedbackModal } from "./FeedbackModal";

export function Header() {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2.5">
            <Logo className="h-7 w-auto text-indigo-600 transition group-hover:text-indigo-500 dark:text-indigo-400" />
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Dev<span className="text-indigo-600 dark:text-indigo-400">Formatters</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/#tools"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white sm:block"
            >
              Все инструменты
            </Link>
            <Link
              href="/faq"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white sm:block"
            >
              ЧаВО
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 lg:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% локальная обработка
            </span>
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
            >
              <MessageSquare className="h-4 w-4" />
              Обратная связь
            </button>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <FeedbackModal open={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </>
  );
}
