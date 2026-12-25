export type CurlTarget = "javascript-fetch" | "node-fetch" | "node-axios" | "python" | "go" | "php";

export interface CurlError {
  message: string;
}

export type CurlResult = { ok: true; output: string } | { ok: false; error: CurlError };

export interface WorkerRequest {
  id: number;
  input: string;
  target: CurlTarget;
}

export interface WorkerResponse {
  id: number;
  result: CurlResult;
}

type CurlConverterModule = typeof import("curlconverter");

const generators: Record<CurlTarget, (mod: CurlConverterModule) => (command: string) => string> = {
  "javascript-fetch": (mod) => mod.toJavaScript,
  "node-fetch": (mod) => mod.toNodeFetch,
  "node-axios": (mod) => mod.toNodeAxios,
  python: (mod) => mod.toPython,
  go: (mod) => mod.toGo,
  php: (mod) => mod.toPhpRequests,
};

export async function convertCurl(input: string, target: CurlTarget): Promise<CurlResult> {
  if (!input.trim()) {
    return { ok: false, error: { message: "Поле ввода пустое — вставьте curl-команду" } };
  }

  try {
    const curlconverter = await import("curlconverter");
    const output = generators[target](curlconverter)(input.trim());
    return { ok: true, output };
  } catch (exception) {
    const message = exception instanceof Error ? exception.message : "Не удалось разобрать curl-команду";
    return { ok: false, error: { message } };
  }
}
