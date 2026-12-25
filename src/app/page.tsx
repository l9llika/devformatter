import Link from "next/link";
import { ArrowRight, FileJson, Lock, Zap } from "lucide-react";
import { ToolSearch } from "@/components/home/ToolSearch";

export default function HomePage() {
  return (
    <>

      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-indigo-50/70 via-white to-white dark:border-slate-900 dark:from-indigo-950/25 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900/70 dark:bg-indigo-950/50 dark:text-indigo-300">
            <Zap className="h-3.5 w-3.5" />
            Бесплатно • Без регистрации • 100% в браузере
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Форматируйте, проверяйте и конвертируйте код за секунды
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Лёгкая и молниеносная коллекция повседневных инструментов разработчика. Вставьте JSON, YAML, XML или cURL — мгновенно получите чистый код, не отправляя данные на сервер.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/json-formatter"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 sm:w-auto"
            >
              <FileJson className="h-4 w-4" />
              Открыть JSON-форматтер
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#tools"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
            >
              Все инструменты
            </Link>
          </div>

          <div className="mx-auto mt-14 grid max-w-3xl gap-6 text-left sm:grid-cols-3">
            <div className="flex gap-3">
              <Zap className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Мгновенно и легко</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Статические страницы и Web Workers справляются даже с большими файлами.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Приватность по умолчанию</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Код остаётся в браузере. Никаких серверов и сбора данных.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <FileJson className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Для ежедневной работы</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Понятные сообщения об ошибках, сворачиваемые блоки и копирование в один клик.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Инструменты разработчика</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Выберите инструмент для форматирования, проверки или преобразования данных.</p>
        </div>
        <ToolSearch />
      </section>
    </>
  );
}
