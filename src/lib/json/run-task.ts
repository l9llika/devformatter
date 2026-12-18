import {
  formatJson,
  minifyJson,
  validateJson,
  type FormatResult,
  type IndentOption,
  type JsonAction,
  type ValidateResult,
  type WorkerRequest,
  type WorkerResponse,
} from "./format";

type PendingEntry = {
  resolve: (result: FormatResult | ValidateResult) => void;
};

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, PendingEntry>();

function getWorker(): Worker | null {
  if (typeof window === "undefined" || typeof Worker === "undefined") {
    return null;
  }
  if (!worker) {
    worker = new Worker(new URL("./worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const entry = pending.get(event.data.id);
      if (entry) {
        pending.delete(event.data.id);
        entry.resolve(event.data.result);
      }
    };
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
    };
  }
  return worker;
}

export function runJsonTask(
  input: string,
  action: JsonAction,
  options: { indent?: IndentOption; sortKeys?: boolean } = {},
): Promise<FormatResult | ValidateResult> {
  const instance = getWorker();
  if (!instance) {
    const result =
      action === "format"
        ? formatJson(input, options.indent ?? "2", options.sortKeys ?? false)
        : action === "minify"
          ? minifyJson(input)
          : validateJson(input);
    return Promise.resolve(result);
  }

  const id = nextId++;
  const request: WorkerRequest = {
    id,
    input,
    action,
    indent: options.indent,
    sortKeys: options.sortKeys,
  };

  return new Promise((resolve) => {
    pending.set(id, { resolve });
    instance.postMessage(request);
  });
}
