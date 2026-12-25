import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "ЧаВО — частые вопросы о DevFormatters",
  description:
    "Ответы на частые вопросы о DevFormatters: приватность и локальная обработка данных, бесплатность инструментов, возможности JSON-форматтера и планы развития.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "ЧаВО — частые вопросы | DevFormatters",
    description:
      "Как устроены инструменты DevFormatters: локальная обработка в браузере, бесплатность и дорожная карта.",
    url: "/faq",
  },
};

const faqs = [
  {
    question: "Отправляется ли мой код на сервер при использовании DevFormatters?",
    answer:
      "Нет. Весь парсинг, форматирование и проверка выполняются прямо в браузере с помощью JavaScript и Web Workers. Всё, что вы вставляете или загружаете, не покидает ваше устройство.",
  },
  {
    question: "DevFormatters бесплатен?",
    answer:
      "Да, каждый инструмент на сайте полностью бесплатен: без регистрации, серверных ограничений на размер файлов и скрытых платных функций.",
  },
  {
    question: "Какие инструменты доступны прямо сейчас?",
    answer:
      "Уже работает JSON-форматтер и валидатор: форматирование, минимизация, диагностика ошибок с номером строки и столбца, сворачиваемые блоки кода. YAML, XML, конвертеры cURL и другие утилиты скоро появятся.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <section className="border-b border-slate-100 bg-gradient-to-b from-indigo-50/70 via-white to-white dark:border-slate-900 dark:from-indigo-950/25 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Частые вопросы
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Коротко о том, как устроен {siteConfig.name}: приватность, бесплатность и что уже можно использовать.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <dl className="divide-y divide-slate-200 dark:divide-slate-800">
          {faqs.map((faq) => (
            <div key={faq.question} className="py-5">
              <dt className="font-semibold text-slate-900 dark:text-white">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
