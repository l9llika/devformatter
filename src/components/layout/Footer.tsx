export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
        <p className="text-xs text-slate-500 dark:text-slate-400">© {new Date().getFullYear()} DevFormatters</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Сделано для ежедневной работы разработчика</p>
        <a
          href="https://rrwebdev.ru"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          aria-label="RRWEBDEV — сайт разработчика"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="-185 -2600 24985 11250"
            aria-hidden="true"
            className="h-4 w-auto fill-current"
          >
            <path d="M-185.21 -2591.8l2638.18 2826.63c1375.13,-7.29 5096.78,62.82 6092.92,62.82 2481.18,0 2386.93,2324.11 -35.73,2476.62 -722.6,45.49 -2797.95,98.02 -3795.89,98.74l5401.97 5778.87 5025.1 0 -3768.82 -3580.4c1931.58,-709.79 2916.2,-2158.23 2324.11,-4836.65l4742.67 58.57c2229.65,4.25 2292.47,2516.79 -94.47,2579.61l-3831.62 0 5464.79 5778.87 5025.11 0 -3706.01 -3580.4c4145.71,-1758.77 2826.61,-7663.28 -2700.99,-7663.28l-18781.32 0z" />
            <polygon points="-122.41,-1147.07 -185.21,3061.44 4777.06,8589.06 8797.16,8589.06 " />
            <polygon points="-185.21,4568.97 -185.21,8589.06 3583.62,8651.88 " />
          </svg>
          <span className="text-sm font-bold tracking-tight">RRWEBDEV</span>
        </a>
      </div>
    </footer>
  );
}
