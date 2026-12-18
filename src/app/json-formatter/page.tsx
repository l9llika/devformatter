import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonFormatterApp } from "@/components/json-formatter/JsonFormatterApp";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Онлайн JSON-форматтер и валидатор — форматирование, минимизация и проверка JSON",
  description:
    "Бесплатный онлайн JSON-форматтер, валидатор и beautifier. Форматируйте JSON с отступами 2 или 4 пробела или табуляцией, сворачивайте блоки, находите синтаксические ошибки с указанием строки и столбца. 100% приватно и локально.",
  alternates: {
    canonical: "/json-formatter",
  },
  openGraph: {
    title: "Онлайн JSON-форматтер и валидатор — DevFormatters",
    description:
      "Форматируйте, минимизируйте, проверяйте и изучайте JSON онлайн со сворачиваемыми блоками и точной диагностикой ошибок. Работает полностью в браузере.",
    url: "/json-formatter",
  },
};

const faqs = [
  {
    question: "Как форматировать и приводить JSON в читаемый вид онлайн?",
    answer:
      "Вставьте сырой JSON в левый редактор и нажмите «Форматировать». Выберите отступ 2 пробела, 4 пробела или табуляцию, при необходимости включите «Сортировку ключей», чтобы упорядочить свойства по алфавиту, затем скопируйте или скачайте результат.",
  },
  {
    question: "Как сворачивать и разворачивать объекты и массивы в JSON?",
    answer:
      "После форматирования в редакторе результата появляются стрелки сворачивания рядом с номерами строк. Нажмите на стрелку, чтобы свернуть или развернуть объект или массив, либо используйте кнопки «Свернуть все блоки» и «Развернуть все блоки» в шапке результата.",
  },
  {
    question: "Почему валидатор считает мой JSON невалидным?",
    answer:
      "Строгий JSON требует двойных кавычек вокруг ключей и строк, запрещает запятые в конце списка и комментарии, а также требует корректно закрытых скобок. Наш валидатор показывает точное место ошибки — строку и столбец — и подсвечивает его в редакторе.",
  },
  {
    question: "Безопасно ли вставлять сюда конфиденциальный JSON?",
    answer:
      "Да. DevFormatters обрабатывает всё локально в вашем браузере. JSON никогда не загружается на сервер, поэтому инструмент безопасен для ответов API, конфигурационных файлов и внутренних данных.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "JSON-форматтер и валидатор",
    url: `${siteConfig.url}/json-formatter`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: "ru-RU",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "RUB",
    },
    description: metadata.description,
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "JSON-форматтер", item: `${siteConfig.url}/json-formatter` },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  },
];

export default function JsonFormatterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Хлебные крошки" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
          Главная
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-700 dark:text-slate-200">JSON-форматтер</span>
      </nav>

      <div className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          JSON-форматтер и валидатор
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Форматируйте, минимизируйте, проверяйте и изучайте JSON мгновенно. Сворачивайте вложенные объекты, переходите к точным синтаксическим ошибкам и сохраняйте приватность — всё работает в браузере.
        </p>
      </div>

      <JsonFormatterApp />

      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Как пользоваться JSON-форматтером</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <li><strong>1. Вставьте или откройте JSON.</strong> Введите или вставьте сырой JSON в редактор ввода, перетащите файл <code>.json</code> или нажмите «Открыть файл».</li>
            <li><strong>2. Выберите параметры форматирования.</strong> Укажите отступ 2 пробела, 4 пробела или табуляцию. Включите «Сортировку ключей», если нужно упорядочить свойства по алфавиту.</li>
            <li><strong>3. Форматируйте, минимизируйте или проверяйте.</strong> Нажмите «Форматировать» для красивого вывода, «Минимизировать» для сжатия JSON в одну строку или «Проверить» для проверки синтаксиса без изменения результата.</li>
            <li><strong>4. Изучайте и экспортируйте.</strong> Сворачивайте вложенные блоки стрелками, копируйте результат в буфер обмена, сохраняйте файлом или переносите обратно во ввод для дальнейшей работы.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Быстро, точно и приватно</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Большие JSON-файлы разбираются и форматируются в фоновом Web Worker, поэтому интерфейс остаётся отзывчивым даже на файлах в несколько мегабайт. Строгая проверка синтаксиса находит запятые в конце списка, комментарии, пропущенные кавычки и незакрытые скобки — и подсвечивает точное место проблемы.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            В отличие от серверных инструментов, ваш код никогда не покидает устройство. Незавершённые черновики сохраняются только в локальном хранилище браузера — вы можете спокойно вернуться к работе позже.
          </p>
        </div>
      </section>

      <section className="mt-14 max-w-4xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Частые вопросы о JSON-форматтере</h2>
        <dl className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
          {faqs.map((faq) => (
            <div key={faq.question} className="py-5">
              <dt className="font-semibold text-slate-900 dark:text-white">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
