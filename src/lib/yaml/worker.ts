import { runYamlTaskSync, type WorkerRequest, type WorkerResponse } from "./format";

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, input, action, indent = "2", sortKeys = false } = event.data;
  const result = runYamlTaskSync(input, action, { indent, sortKeys });

  self.postMessage({ id, result } satisfies WorkerResponse);
};

export {};
