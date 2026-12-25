// Браузерный шим для Node-модулей: emscripten-обвязка web-tree-sitter
// содержит ветку для Node.js с require("fs")/require("path"), которая в
// браузере никогда не выполняется, но должна компилироваться бандлером.
export function readFileSync(): never {
  throw new Error("fs недоступен в браузере");
}

export function readFile(
  _filename: string,
  _options: unknown,
  callback?: (error: Error) => void,
): void {
  callback?.(new Error("fs недоступен в браузере"));
}
