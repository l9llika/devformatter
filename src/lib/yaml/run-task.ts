import {
  runYamlTaskSync,
  type WorkerRequest,
  type WorkerResponse,
  type YamlResult,
} from "./format";

type PendingEntry = {
  resolve: (result: YamlResult) => void;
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

export function runYamlTask(
  input: string,
  action: WorkerRequest["action"],
  options: { indent?: WorkerRequest["indent"]; sortKeys?: boolean } = {},
): Promise<YamlResult> {
  const instance = getWorker();
  if (!instance) {
    return Promise.resolve(runYamlTaskSync(input, action, options));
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
