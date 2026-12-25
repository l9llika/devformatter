import { convertCurl, type CurlResult, type WorkerRequest, type WorkerResponse } from "./convert";

type PendingEntry = {
  resolve: (result: CurlResult) => void;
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

export function runCurlTask(input: string, target: WorkerRequest["target"]): Promise<CurlResult> {
  const instance = getWorker();
  if (!instance) {
    return convertCurl(input, target);
  }

  const id = nextId++;
  const request: WorkerRequest = { id, input, target };

  return new Promise((resolve) => {
    pending.set(id, { resolve });
    instance.postMessage(request);
  });
}
