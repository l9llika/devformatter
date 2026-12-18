import {
  formatJson,
  minifyJson,
  validateJson,
  type FormatResult,
  type ValidateResult,
  type WorkerRequest,
  type WorkerResponse,
} from "./format";

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, input, action, indent = "2", sortKeys = false } = event.data;
  let result: FormatResult | ValidateResult;

  switch (action) {
    case "format":
      result = formatJson(input, indent, sortKeys);
      break;
    case "minify":
      result = minifyJson(input);
      break;
    case "validate":
      result = validateJson(input);
      break;
  }

  self.postMessage({ id, result } satisfies WorkerResponse);
};

export {};
