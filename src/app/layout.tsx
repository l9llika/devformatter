import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "DevFormatters — быстрые и приватные онлайн-инструменты: JSON-форматтер и не только",
    template: "%s | DevFormatters",
  },
  description: siteConfig.description,
  keywords: [
    "json форматтер",
    "json валидатор",
    "онлайн форматтер",
    "инструменты разработчика",
    "beautify json",
    "minify json",
    "проверить json",
  ],
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: "DevFormatters — быстрые и приватные онлайн-инструменты",
    description: siteConfig.description,
    locale: "ru_RU",
  },
  twitter: {
    card: "summary",
    title: "DevFormatters — быстрые и приватные онлайн-инструменты",
    description: siteConfig.description,
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
