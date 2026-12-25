import { computeDiff, type WorkerRequest, type WorkerResponse } from "./diff";

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, inputA, inputB, mode, sortKeys = false } = event.data;
  const result = computeDiff(inputA, inputB, mode, sortKeys);

  self.postMessage({ id, result } satisfies WorkerResponse);
};

export {};
