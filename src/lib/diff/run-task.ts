import { computeDiff, type DiffResult, type WorkerRequest, type WorkerResponse } from "./diff";

type PendingEntry = {
  resolve: (result: DiffResult) => void;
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

export function runDiffTask(
  inputA: string,
  inputB: string,
  mode: WorkerRequest["mode"],
  options: { sortKeys?: boolean } = {},
): Promise<DiffResult> {
  const instance = getWorker();
  if (!instance) {
    return Promise.resolve(computeDiff(inputA, inputB, mode, options.sortKeys));
  }

  const id = nextId++;
  const request: WorkerRequest = { id, inputA, inputB, mode, sortKeys: options.sortKeys };

  return new Promise((resolve) => {
    pending.set(id, { resolve });
    instance.postMessage(request);
  });
}
