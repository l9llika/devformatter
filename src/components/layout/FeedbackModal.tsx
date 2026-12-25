"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type FeedbackModalProps = {
  open: boolean;
  onClose: () => void;
};

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const inputClassName =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-400";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="feedback-modal-title" className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Обратная связь
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Расскажите, что улучшить или какой инструмент добавить.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="feedback-name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Имя
            </label>
            <input id="feedback-name" name="name" type="text" required placeholder="Как к вам обращаться" className={inputClassName} />
          </div>
          <div>
            <label htmlFor="feedback-email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input id="feedback-email" name="email" type="email" required placeholder="you@example.com" className={inputClassName} />
          </div>
          <div>
            <label htmlFor="feedback-message" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Отзыв
            </label>
            <textarea
              id="feedback-message"
              name="message"
              required
              rows={4}
              placeholder="Опишите идею, ошибку или пожелание"
              className={`${inputClassName} resize-none`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            Отправить
          </button>
        </form>
      </div>
    </div>
  );
}
