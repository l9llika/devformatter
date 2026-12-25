// Браузерный шим для Node-модуля path (см. shims/node-fs.ts).
export function normalize(path: string): string {
  return path;
}

export function join(...parts: string[]): string {
  return parts.join("/");
}

export function dirname(path: string): string {
  return path.slice(0, path.lastIndexOf("/") + 1);
}
