import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CurlConverterApp } from "@/components/curl-converter/CurlConverterApp";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Конвертер cURL в код — fetch, Axios, Python, Go и PHP онлайн",
  description:
    "Бесплатный онлайн-конвертер cURL: превращайте команды curl в JavaScript fetch, Node.js, Axios, Python requests, Go и PHP. Разбор выполняется локально в браузере — токены и URL не покидают ваше устройство.",
  alternates: {
    canonical: "/curl-converter",
  },
  openGraph: {
    title: "Конвертер cURL в код — DevFormatters",
    description:
      "Вставьте curl-команду — получите готовый код на fetch, Axios, Node.js, Python, Go или PHP. Работает полностью в браузере.",
    url: "/curl-converter",
  },
};

const faqs = [
  {
    question: "Как конвертировать curl в JavaScript fetch?",
    answer:
      "Скопируйте curl-команду из DevTools браузера или документации API и вставьте её в левое поле. Выберите «JS fetch» и нажмите «Конвертировать» — справа появится готовый вызов fetch с заголовками, методом и телом запроса.",
  },
  {
    question: "Какие языки поддерживает конвертер?",
    answer:
      "JavaScript (fetch для браузера), Node.js (fetch и Axios), Python (requests), Go (net/http) и PHP (requests). Поддерживаются флаги -X, -H, -d и --data-binary, -u, -F, --compressed и многие другие.",
  },
  {
    question: "Безопасно ли вставлять команды с токенами авторизации?",
    answer:
      "Да. Команда разбирается полностью локально в вашем браузере в фоновом Web Worker. Ни команда, ни сгенерированный код никогда не отправляются на сервер.",
  },
  {
    question: "Почему конвертер не разбирает мою команду?",
    answer:
      "Проверьте, что команда начинается с curl и не содержит обёрток вроде переменных shell или pipe. Если флаг ещё не поддерживается, конвертер сообщит об этом — замените флаг на эквивалентный (-H, -d) и повторите.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Конвертер cURL в код",
    url: `${siteConfig.url}/curl-converter`,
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
      { "@type": "ListItem", position: 2, name: "Конвертер cURL", item: `${siteConfig.url}/curl-converter` },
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

export default function CurlConverterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Хлебные крошки" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
          Главная
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-700 dark:text-slate-200">Конвертер cURL</span>
      </nav>

      <div className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Конвертер cURL в код
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Вставьте curl-команду — получите готовый код на JavaScript fetch, Axios, Node.js, Python, Go или PHP. Заголовки, метод, тело и авторизация переносятся автоматически.
        </p>
      </div>

      <CurlConverterApp />

      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Как пользоваться конвертером cURL</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <li><strong>1. Скопируйте команду.</strong> В Chrome и Firefox откройте DevTools → Network, кликните правой кнопкой по запросу и выберите «Copy as cURL», либо возьмите команду из документации API.</li>
            <li><strong>2. Вставьте и выберите язык.</strong> Вставьте команду в левый редактор. Над результатом выберите целевой язык: JS fetch, Node fetch, Axios, Python, Go или PHP.</li>
            <li><strong>3. Конвертируйте.</strong> Нажмите «Конвертировать» или ⌘/Ctrl + Enter — справа появится код с заголовками, методом, параметрами и телом запроса.</li>
            <li><strong>4. Забирайте код.</strong> Копируйте в буфер обмена, сохраняйте файлом с правильным расширением или переносите во ввод для доработки.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Из DevTools в рабочий код за секунду</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Конвертер понимает многострочные команды с обратными слэшами, одиночные и двойные кавычки, флаги -X, -H, -d и --data-binary, -u, -F, --compressed и многие другие. Разбор выполняется в фоновом Web Worker — интерфейс остаётся отзывчивым на длинных командах.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            В отличие от онлайн-сервисов, здесь команда никуда не отправляется. Bearer-токены, приватные endpoint'ы и payload'ы остаются на вашем устройстве, а выбранный язык и черновик сохраняются только локально.
          </p>
        </div>
      </section>

      <section className="mt-14 max-w-4xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Частые вопросы о конвертере cURL</h2>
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
