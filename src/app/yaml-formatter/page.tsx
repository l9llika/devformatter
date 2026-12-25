import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { YamlFormatterApp } from "@/components/yaml-formatter/YamlFormatterApp";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Онлайн YAML-форматтер и конвертер JSON — форматирование и преобразование YAML",
  description:
    "Бесплатный онлайн YAML-форматтер: форматируйте YAML с отступами 2 или 4 пробела, конвертируйте YAML в JSON и JSON в YAML с точной диагностикой ошибок. Работает полностью локально в браузере.",
  alternates: {
    canonical: "/yaml-formatter",
  },
  openGraph: {
    title: "Онлайн YAML-форматтер и конвертер JSON — DevFormatters",
    description:
      "Форматируйте YAML и конвертируйте между YAML и JSON онлайн. Точные позиции ошибок, сортировка ключей, работа целиком в браузере.",
    url: "/yaml-formatter",
  },
};

const faqs = [
  {
    question: "Как отформатировать YAML онлайн?",
    answer:
      "Вставьте YAML-документ в левый редактор и нажмите «Форматировать». Выберите отступ 2 или 4 пробела — документ будет приведён к каноничному виду с едиными отступами и корректными переносами.",
  },
  {
    question: "Как конвертировать YAML в JSON и обратно?",
    answer:
      "Вставьте YAML и нажмите «В JSON» — получите валидный JSON с выбранным отступом. Чтобы превратить JSON в YAML, вставьте JSON во ввод и нажмите «Из YAML»: инструмент распознает формат автоматически и покажет ошибку с номером строки и столбца, если ввод некорректен.",
  },
  {
    question: "Безопасно ли вставлять рабочие конфиги и секреты?",
    answer:
      "Да. Весь разбор и форматирование выполняются локально в вашем браузере через Web Worker. Документ никогда не отправляется на сервер, а незавершённый черновик хранится только в локальном хранилище браузера.",
  },
  {
    question: "Почему мой YAML считается невалидным?",
    answer:
      "Частые причины: табуляции вместо пробелов, двоеточие без пробела после ключа, незакрытые кавычки или скобки потоковой коллекции. Валидатор показывает точное место — строку и столбец — и подсвечивает его в редакторе.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "YAML-форматтер и конвертер JSON",
    url: `${siteConfig.url}/yaml-formatter`,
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
      { "@type": "ListItem", position: 2, name: "YAML-форматтер", item: `${siteConfig.url}/yaml-formatter` },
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

export default function YamlFormatterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Хлебные крошки" className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
          Главная
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-700 dark:text-slate-200">YAML-форматтер</span>
      </nav>

      <div className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          YAML-форматтер и конвертер JSON
        </h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          Форматируйте YAML, конвертируйте YAML в JSON и обратно. Единые отступы, сортировка ключей, точные позиции ошибок — всё мгновенно и полностью в браузере.
        </p>
      </div>

      <YamlFormatterApp />

      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Как пользоваться YAML-форматтером</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <li><strong>1. Вставьте или откройте документ.</strong> Введите YAML, перетащите файл <code>.yaml</code>, <code>.yml</code> или <code>.json</code> либо нажмите «Открыть файл».</li>
            <li><strong>2. Выберите отступы.</strong> Задайте 2 или 4 пробела. Для конвертации в JSON включите «Сортировку ключей», чтобы упорядочить свойства по алфавиту.</li>
            <li><strong>3. Форматируйте или конвертируйте.</strong> «Форматировать» приводит YAML к каноничному виду, «В JSON» превращает YAML в JSON, «Из JSON» превращает JSON во вводе обратно в YAML.</li>
            <li><strong>4. Забирайте результат.</strong> Копируйте в буфер обмена, сохраняйте файлом или переносите обратно во ввод для следующего преобразования.</li>
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Точные ошибки и полная приватность</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Парсинг выполняется в фоновом Web Worker, поэтому интерфейс не зависает даже на больших конфигурациях Docker, Kubernetes и CI. Ошибки YAML показываются с точной строкой и столбцом, а проблемное место подсвечивается прямо в редакторе.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Документы не покидают ваше устройство: никаких серверов, аналитики по содержимому и скрытой загрузки. Черновик сохраняется локально и ждёт вас после перезагрузки страницы.
          </p>
        </div>
      </section>

      <section className="mt-14 max-w-4xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Частые вопросы о YAML-форматтере</h2>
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
