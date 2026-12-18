import Link from "next/link";
import { tools } from "@/lib/tools";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">DevFormatters</p>
          <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            Бесплатные онлайн-инструменты для разработчиков. Каждый форматтер работает локально в браузере — без загрузки и отслеживания вашего кода.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Популярные инструменты</p>
          <ul className="mt-3 space-y-2">
            {tools
              .filter((tool) => tool.available)
              .map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="text-sm text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Приватность</p>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Весь парсинг и форматирование выполняется на вашем устройстве. Черновики хранятся только в локальном хранилище браузера.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
        © {new Date().getFullYear()} DevFormatters. Сделано для ежедневной работы разработчика.
      </div>
    </footer>
  );
}
