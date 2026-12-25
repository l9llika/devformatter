import { convertCurl, type WorkerRequest, type WorkerResponse } from "./convert";

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, input, target } = event.data;
  void convertCurl(input, target).then((result) => {
    self.postMessage({ id, result } satisfies WorkerResponse);
  });
};

export {};
