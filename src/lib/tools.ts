import {
  Binary,
  Braces,
  CodeXml,
  FileCode2,
  FileJson,
  GitCompare,
  KeyRound,
  Regex,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "JSON" | "Разметка и конфиги" | "Конвертеры" | "Утилиты";

export interface Tool {
  slug: string;
  name: string;
  shortDescription: string;
  category: ToolCategory;
  icon: LucideIcon;
  keywords: string[];
  available: boolean;
}

export const tools: Tool[] = [
  {
    slug: "json-formatter",
    name: "JSON-форматтер и валидатор",
    shortDescription:
      "Форматирование, минимизация, проверка и просмотр JSON с подсветкой синтаксиса и сворачиваемыми блоками.",
    category: "JSON",
    icon: FileJson,
    keywords: ["json", "форматтер", "валидатор", "beautify", "minify", "проверить"],
    available: true,
  },
  {
    slug: "yaml-formatter",
    name: "YAML-форматтер и конвертер JSON",
    shortDescription: "Форматируйте YAML и конвертируйте между YAML и JSON с мгновенной проверкой.",
    category: "Разметка и конфиги",
    icon: FileCode2,
    keywords: ["yaml", "yml", "json", "конвертер"],
    available: true,
  },
  {
    slug: "diff-checker",
    name: "Diff для текста и JSON",
    shortDescription: "Сравнивайте тексты или JSON-документы и подсвечивайте различия.",
    category: "Утилиты",
    icon: GitCompare,
    keywords: ["diff", "сравнение", "json diff", "текст"],
    available: true,
  },
  {
    slug: "xml-formatter",
    name: "XML-форматтер",
    shortDescription: "Форматируйте XML с отступами и проверкой корректности документа.",
    category: "Разметка и конфиги",
    icon: CodeXml,
    keywords: ["xml", "html", "отступы", "формат"],
    available: false,
  },
  {
    slug: "curl-converter",
    name: "Конвертер cURL в код",
    shortDescription: "Превращайте команды cURL в fetch, Axios, Python, Go и другие языки.",
    category: "Конвертеры",
    icon: Terminal,
    keywords: ["curl", "fetch", "axios", "python", "http"],
    available: true,
  },
  {
    slug: "base64",
    name: "Base64: кодирование и декодирование",
    shortDescription: "Кодируйте и декодируйте строки и файлы в Base64 прямо в браузере.",
    category: "Утилиты",
    icon: Binary,
    keywords: ["base64", "кодировать", "декодировать", "btoa", "atob"],
    available: false,
  },
  {
    slug: "jwt-decoder",
    name: "JWT-декодер",
    shortDescription: "Декодируйте и изучайте JSON Web Tokens локально, не отправляя секреты никуда.",
    category: "Утилиты",
    icon: KeyRound,
    keywords: ["jwt", "токен", "декодер", "auth"],
    available: false,
  },
  {
    slug: "regex-tester",
    name: "Тестер регулярных выражений",
    shortDescription: "Проверяйте регулярные выражения с подсветкой совпадений и групп.",
    category: "Утилиты",
    icon: Regex,
    keywords: ["regex", "regexp", "регулярное выражение", "совпадение"],
    available: false,
  },
];
