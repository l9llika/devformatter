"use client";

import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { tools, type ToolCategory } from "@/lib/tools";

const categories: Array<"Все" | ToolCategory> = [
  "Все",
  "JSON",
  "Разметка и конфиги",
  "Конвертеры",
  "Утилиты",
];

export function ToolSearch() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("Все");

  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = activeCategory === "Все" || tool.category === activeCategory;
      const matchesQuery =
        !normalized ||
        tool.name.toLowerCase().includes(normalized) ||
        tool.shortDescription.toLowerCase().includes(normalized) ||
        tool.keywords.some((keyword) => keyword.includes(normalized));
      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                activeCategory === category
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        <label className="relative block md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск инструментов (json, curl, yaml)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-400"
          />
        </label>
      </div>

      {filteredTools.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Инструменты по запросу «{query}» не найдены. Попробуйте другой запрос.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const card = (
              <div
                className={`group relative flex h-full flex-col rounded-2xl border p-6 transition ${
                  tool.available
                    ? "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-700"
                    : "border-dashed border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                      tool.available
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
                        : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  {tool.available ? (
                    <ArrowRight className="h-4 w-4 text-emerald-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-400 dark:text-emerald-300 dark:group-hover:text-emerald-300" />
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <Clock className="h-3 w-3" />
                      Скоро
                    </span>
                  )}
                </div>
                <h3
                  className={`mt-4 font-semibold ${
                    tool.available
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.shortDescription}
                </p>
                <span className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {tool.category}
                </span>
              </div>
            );

            return tool.available ? (
              <Link key={tool.slug} href={`/${tool.slug}`} className="block h-full">
                {card}
              </Link>
            ) : (
              <div key={tool.slug}>{card}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
