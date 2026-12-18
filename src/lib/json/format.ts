import { parseTree, type ParseError } from "jsonc-parser";

// Mirrors jsonc-parser's ParseErrorCode (a const enum, which cannot be imported with isolatedModules).
const JsonParseErrorCode = {
  InvalidSymbol: 1,
  InvalidNumberFormat: 2,
  PropertyNameExpected: 3,
  ValueExpected: 4,
  ColonExpected: 5,
  CommaExpected: 6,
  CloseBraceExpected: 7,
  CloseBracketExpected: 8,
  EndOfFileExpected: 9,
  InvalidCommentToken: 10,
  UnexpectedEndOfComment: 11,
  UnexpectedEndOfString: 12,
  UnexpectedEndOfNumber: 13,
  InvalidUnicode: 14,
  InvalidEscapeCharacter: 15,
  InvalidCharacter: 16,
} as const;

export type IndentOption = "2" | "4" | "tab";
export type JsonAction = "format" | "minify" | "validate";

export interface JsonError {
  message: string;
  line: number;
  column: number;
  offset: number;
  length: number;
}

export type ParseResult = { ok: true; value: unknown } | { ok: false; error: JsonError };
export type FormatResult = { ok: true; output: string } | { ok: false; error: JsonError };
export type ValidateResult = { ok: true } | { ok: false; error: JsonError };

export interface WorkerRequest {
  id: number;
  input: string;
  action: JsonAction;
  indent?: IndentOption;
  sortKeys?: boolean;
}

export interface WorkerResponse {
  id: number;
  result: FormatResult | ValidateResult;
}

const errorMessages: Record<number, string> = {
  [JsonParseErrorCode.InvalidSymbol]: "Недопустимый символ или токен JSON",
  [JsonParseErrorCode.InvalidNumberFormat]: "Недопустимый формат числа",
  [JsonParseErrorCode.PropertyNameExpected]: "Ожидалось имя свойства в двойных кавычках",
  [JsonParseErrorCode.ValueExpected]: "Ожидалось значение JSON (объект, массив, строка, число, true, false или null)",
  [JsonParseErrorCode.ColonExpected]: "Ожидалось ':' после имени свойства",
  [JsonParseErrorCode.CommaExpected]: "Ожидалась ',' или закрывающая скобка",
  [JsonParseErrorCode.CloseBraceExpected]: "Ожидалась '}' для закрытия объекта",
  [JsonParseErrorCode.CloseBracketExpected]: "Ожидалась ']' для закрытия массива",
  [JsonParseErrorCode.EndOfFileExpected]: "Лишнее содержимое после корневого значения JSON",
  [JsonParseErrorCode.InvalidCommentToken]: "Комментарии не допускаются в строгом JSON",
  [JsonParseErrorCode.UnexpectedEndOfComment]: "Незавершённый комментарий",
  [JsonParseErrorCode.UnexpectedEndOfString]: "Незавершённая строка",
  [JsonParseErrorCode.UnexpectedEndOfNumber]: "Незавершённое число",
  [JsonParseErrorCode.InvalidUnicode]: "Недопустимая Unicode-последовательность",
  [JsonParseErrorCode.InvalidEscapeCharacter]: "Недопустимый escape-символ в строке",
  [JsonParseErrorCode.InvalidCharacter]: "Недопустимый символ в строке (неэкранированный управляющий символ?)",
};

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

function describeError(input: string, parseError: ParseError): string {
  if (input.trim().length === 0) {
    return "Поле ввода пустое — вставьте или введите JSON";
  }

  const offendingChar = input[parseError.offset];
  if (
    (offendingChar === "}" || offendingChar === "]") &&
    input.slice(0, parseError.offset).trimEnd().endsWith(",")
  ) {
    return `Запятые в конце списка не допускаются в JSON (удалите ',' перед '${offendingChar}')`;
  }

  if (input.slice(parseError.offset).trimStart().startsWith("//") || input.slice(parseError.offset).trimStart().startsWith("/*")) {
    return "Комментарии не допускаются в строгом JSON";
  }

  return errorMessages[parseError.error] ?? "Invalid JSON syntax";
}

export function parseJson(input: string): ParseResult {
  const errors: ParseError[] = [];
  const tree = parseTree(input, errors, {
    allowTrailingComma: false,
    disallowComments: true,
  });

  if (errors.length > 0 || !tree) {
    const firstError =
      errors[0] ??
      ({
        error: JsonParseErrorCode.ValueExpected,
        offset: 0,
        length: input.length,
      } satisfies ParseError);
    const { line, column } = offsetToLineColumn(input, firstError.offset);
    return {
      ok: false,
      error: {
        message: describeError(input, firstError),
        line,
        column,
        offset: firstError.offset,
        length: Math.max(1, firstError.length),
      },
    };
  }

  try {
    const value: unknown = JSON.parse(input);
    return { ok: true, value };
  } catch {
    const { line, column } = offsetToLineColumn(input, 0);
    return {
      ok: false,
      error: {
        message: "Недопустимое строгое JSON-значение",
        line,
        column,
        offset: 0,
        length: 1,
      },
    };
  }

}

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortJsonKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

export function formatJson(input: string, indent: IndentOption = "2", sortKeys = false): FormatResult {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  const data = sortKeys ? sortJsonKeys(parsed.value) : parsed.value;
  const space = indent === "tab" ? "\t" : Number(indent);
  return { ok: true, output: JSON.stringify(data, null, space) };
}

export function minifyJson(input: string): FormatResult {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  return { ok: true, output: JSON.stringify(parsed.value) };
}

export function validateJson(input: string): ValidateResult {
  const parsed = parseJson(input);
  return parsed.ok ? { ok: true } : parsed;
}
