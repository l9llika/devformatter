import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DiffCheckerApp } from "@/components/diff-checker/DiffCheckerApp";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Онлайн Diff: сравнение текста и JSON с подсветкой различий",
  description:
    "Бесплатный онлайн diff-инструмент: сравнивайте тексты и JSON-документы с подсветкой добавленных и удалённых строк. JSON нормализуется перед сравнением, различия в отступах и порядке ключей игнорируются. Работает локально в браузере.",
  alternates: {
    canonical: "/diff-checker",
  },
  openGraph: {
    title: "Diff для текста и JSON — DevFormatters",
    description:
      "Сравнивайте два текста или JSON-документа онлайн: добавленные и удалённые строки подсвечиваются, JSON можно сравнивать с сортировкой ключей. Всё в браузере.",
    url: "/diff-checker",
  },
};

const faqs = [
  {
    question: "Как сравнить два JSON-файла онлайн?",
    answer:
      "Вставьте или загрузите оригинальный JSON в поле A, изменённый — в поле B и нажмите «Сравнить». В JSON-режиме документы приводятся к каноничному виду, поэтому различия в отступах и порядке ключей не считаются изменениями — видны только реальные различия значений.",
  },
  {
    question: "Чем отличается JSON-режим от текстового?",
    answer:
      "Текстовый режим сравнивает строки как есть — подходит для логов, конфигов и кода. JSON-режим сначала парсит оба документа и форматирует их одинаково, поэтому перестановка полей или другой отступ не создадут ложных различий.",
  },
  {
    question: "Можно ли игнорировать порядок ключей в JSON?",
    answer:
      "Да. Включите «Сортировка ключей» — оба документа будут упорядочены по алфавиту на всех уровнях вложенности перед сравнением, и перестановка свойств не будет считаться изменением.",
  },
  {
    question: "Куда отправляются сравниваемые данные?",
    answer:
      "Никуда. Сравнение выполняется локально в вашем браузере через Web Worker. Файлы и вставленный текст не покидают устройство, а черновики хранятся только в локальном хранилище браузера.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Diff для текста и JSON",
    url: `${siteConfig.url}/diff-checker`,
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
      { "@type": "ListItem", position: 2, name: "Diff для текста и JSON", item: `${siteConfig.url}/diff-checker` },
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

export default function DiffCheckerPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Хлебные крошки" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
          Главная
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-700 dark:text-slate-200">Diff для текста и JSON</span>
      </nav>

      <div className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Diff для текста и JSON
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Сравнивайте два текста или JSON-документа: добавленные и удалённые строки подсвечиваются, длинные одинаковые фрагменты сворачиваются, а JSON можно сравнивать с нормализацией и сортировкой ключей.
        </p>
      </div>

      <DiffCheckerApp />

      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Как пользоваться сравнением</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <li><strong>1. Вставьте оба варианта.</strong> Оригинал — в поле A, изменённую версию — в поле B. Файл можно открыть кнопкой «Открыть файл» или перетащить в любое поле.</li>
            <li><strong>2. Выберите режим.</strong> «JSON» нормализует документы перед сравнением, «Текст» сравнивает строки как есть. Для JSON включите «Сортировку ключей», чтобы игнорировать порядок свойств.</li>
            <li><strong>3. Сравните.</strong> Нажмите «Сравнить» или ⌘/Ctrl + Enter. Добавленные строки подсвечены зелёным, удалённые — красным, длинные одинаковые фрагменты свёрнуты.</li>
            <li><strong>4. Экспортируйте.</strong> Копируйте результат в формате unified diff или сохраняйте файлом для code review и архива изменений.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Точный diff без ложных срабатываний</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Сравнение выполняется в фоновом Web Worker на построчном алгоритме, поэтому остаётся быстрым даже на логах и конфигах в тысячи строк. В JSON-режиме оба документа парсятся строгим валидатором: если в одном из полей ошибка, инструмент покажет её точное место — строку и столбец.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Подходит для проверки правок API-ответов, конфигурационных файлов, локалей и любых текстов. Как и все инструменты {siteConfig.name}, diff работает без сервера — данные не покидают ваше устройство.
          </p>
        </div>
      </section>

      <section className="mt-14 max-w-4xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Частые вопросы о diff-инструменте</h2>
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
