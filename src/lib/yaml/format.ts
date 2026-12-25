import { dump, load, YAMLException } from "js-yaml";
import { parseJson, sortJsonKeys, type IndentOption, type JsonError } from "../json/format";

export type YamlAction = "format" | "to-json" | "to-yaml";

export type YamlError = JsonError;

export type YamlResult = { ok: true; output: string } | { ok: false; error: YamlError };

export interface WorkerRequest {
  id: number;
  input: string;
  action: YamlAction;
  indent?: IndentOption;
  sortKeys?: boolean;
}

export interface WorkerResponse {
  id: number;
  result: YamlResult;
}

function offsetToLineColumn(input: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(offset, input.length));
  let line = 1;
  let lastLineStart = 0;
  for (let i = 0; i < safeOffset; i++) {
    if (input.charCodeAt(i) === 10) {
      line++;
      lastLineStart = i + 1;
    }
  }
  return { line, column: safeOffset - lastLineStart + 1 };
}

function describeYamlError(input: string, exception: unknown): YamlError {
  if (input.trim().length === 0) {
    return { message: "Поле ввода пустое — вставьте или введите YAML", line: 1, column: 1, offset: 0, length: 1 };
  }

  if (exception instanceof YAMLException && exception.mark) {
    const { line, column, position } = exception.mark;
    return {
      message: exception.reason,
      line: line + 1,
      column: column + 1,
      offset: position,
      length: 1,
    };
  }

  const message = exception instanceof Error ? exception.message : "Некорректный YAML";
  const { line, column } = offsetToLineColumn(input, 0);
  return { message, line, column, offset: 0, length: 1 };
}

function parseYaml(input: string): { ok: true; value: unknown } | { ok: false; error: YamlError } {
  try {
    return { ok: true, value: load(input) };
  } catch (exception) {
    return { ok: false, error: describeYamlError(input, exception) };
  }
}

function yamlSpace(indent: IndentOption = "2"): number {
  return indent === "tab" ? 2 : Number(indent);
}

export function formatYaml(input: string, indent: IndentOption = "2"): YamlResult {
  const parsed = parseYaml(input);
  if (!parsed.ok) return parsed;
  if (parsed.value === undefined) {
    return { ok: false, error: { message: "Пустой YAML-документ — нечего форматировать", line: 1, column: 1, offset: 0, length: 1 } };
  }
  return { ok: true, output: dump(parsed.value, { indent: yamlSpace(indent), noRefs: true }) };
}

export function yamlToJson(input: string, indent: IndentOption = "2", sortKeys = false): YamlResult {
  const parsed = parseYaml(input);
  if (!parsed.ok) return parsed;
  if (parsed.value === undefined) {
    return { ok: false, error: { message: "Пустой YAML-документ — нечего конвертировать", line: 1, column: 1, offset: 0, length: 1 } };
  }
  const data = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
  const space = indent === "tab" ? "\t" : Number(indent);
  return { ok: true, output: JSON.stringify(data, null, space) };
}

export function jsonToYaml(input: string, indent: IndentOption = "2"): YamlResult {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  return { ok: true, output: dump(parsed.value, { indent: yamlSpace(indent), noRefs: true }) };
}

export function runYamlTaskSync(input: string, action: YamlAction, options: { indent?: IndentOption; sortKeys?: boolean } = {}): YamlResult {
  switch (action) {
    case "format":
      return formatYaml(input, options.indent);
    case "to-json":
      return yamlToJson(input, options.indent, options.sortKeys);
    case "to-yaml":
      return jsonToYaml(input, options.indent);
  }
}
