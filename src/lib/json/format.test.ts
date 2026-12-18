import { describe, expect, it } from "vitest";
import { formatJson, minifyJson, parseJson, sortJsonKeys, validateJson } from "./format";

describe("formatJson", () => {
  it("formats minified JSON with 2-space indentation", () => {
    const result = formatJson('{"name":"test","items":[1,2,{"ok":true}]}', "2");
    expect(result).toEqual({
      ok: true,
      output: '{\n  "name": "test",\n  "items": [\n    1,\n    2,\n    {\n      "ok": true\n    }\n  ]\n}',
    });
  });

  it("supports 4-space and tab indentation", () => {
    const input = '{"a":[1]}';
    expect(formatJson(input, "4")).toEqual({ ok: true, output: '{\n    "a": [\n        1\n    ]\n}' });
    expect(formatJson(input, "tab")).toEqual({ ok: true, output: '{\n\t"a": [\n\t\t1\n\t]\n}' });
  });

  it("sorts object keys recursively when enabled", () => {
    const input = '{"z":1,"a":{"d":4,"b":2},"list":[{"y":1,"x":2}]}';
    const result = formatJson(input, "2", true);
    expect(result).toEqual({
      ok: true,
      output:
        '{\n  "a": {\n    "b": 2,\n    "d": 4\n  },\n  "list": [\n    {\n      "x": 2,\n      "y": 1\n    }\n  ],\n  "z": 1\n}',
    });
  });
});

describe("minifyJson", () => {
  it("compresses pretty JSON into a single line", () => {
    const result = minifyJson('{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}');
    expect(result).toEqual({ ok: true, output: '{"a":1,"b":[true,null]}' });
  });

  it("preserves string contents while minifying", () => {
    const result = minifyJson('{\n  "text": "hello, world { }"\n}');
    expect(result).toEqual({ ok: true, output: '{"text":"hello, world { }"}' });
  });
});

describe("validation and errors", () => {
  it("accepts valid JSON primitives and objects", () => {
    expect(validateJson('{"a":1}')).toEqual({ ok: true });
    expect(validateJson("[1, 2, 3]")).toEqual({ ok: true });
    expect(validateJson("null")).toEqual({ ok: true });
    expect(validateJson('"hello"')).toEqual({ ok: true });
  });

  it("reports empty input with a clear message", () => {
    const result = parseJson("   ");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/пуст/i);
      expect(result.error.line).toBe(1);
      expect(result.error.column).toBeGreaterThanOrEqual(1);
    }
  });

  it("detects trailing commas with exact line and column", () => {
    const result = parseJson('{\n  "a": 1,\n}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/запятые в конце списка/i);
      expect(result.error.line).toBe(3);
      expect(result.error.column).toBe(1);
    }
  });

  it("detects unquoted property names", () => {
    const result = parseJson("{foo: 1}");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBe(1);
      expect(result.error.column).toBe(2);
    }
  });

  it("detects missing commas", () => {
    const result = parseJson('{"a": 1 "b": 2}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toMatch(/ожидалась/i);
      expect(result.error.column).toBe(9);
    }
  });

  it("detects unclosed objects and arrays", () => {
    expect(parseJson('{"a": [1, 2}').ok).toBe(false);
    expect(parseJson('{"a": 1').ok).toBe(false);
  });

  it("rejects comments in strict JSON", () => {
    const result = parseJson('{\n  // comment\n  "a": 1\n}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBe(2);
    }
  });

  it("rejects single quotes and trailing root content", () => {
    expect(parseJson("{'a': 1}").ok).toBe(false);
    expect(parseJson('{"a": 1} {"b": 2}').ok).toBe(false);
  });
});

describe("sortJsonKeys", () => {
  it("does not mutate the original object", () => {
    const original = { b: 1, a: 2 };
    const sorted = sortJsonKeys(original);
    expect(Object.keys(original)).toEqual(["b", "a"]);
    expect(Object.keys(sorted as Record<string, unknown>)).toEqual(["a", "b"]);
  });
});
