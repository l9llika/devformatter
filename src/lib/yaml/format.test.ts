import { describe, expect, it } from "vitest";
import { formatYaml, jsonToYaml, yamlToJson } from "./format";

const SAMPLE = `name: DevFormatters
version: 1
private: true
features:
  - format
  - validate
settings:
  indent: 2
  sortKeys: false
`;

describe("formatYaml", () => {
  it("форматирует YAML с отступом 2 пробела", () => {
    const result = formatYaml("b: 1\na:\n  - foo\n  - bar\n", "2");
    expect(result).toEqual({ ok: true, output: "b: 1\na:\n  - foo\n  - bar\n" });
  });

  it("форматирует YAML с отступом 4 пробела", () => {
    const result = formatYaml("a:\n- foo\n", "4");
    expect(result.ok && result.output).toBe("a:\n    - foo\n");
  });

  it("приводит образец к каноничному виду", () => {
    const result = formatYaml(SAMPLE, "2");
    expect(result.ok).toBe(true);
  });

  it("возвращает ошибку с позицией для невалидного YAML", () => {
    const result = formatYaml("a: [1, 2\nb: }", "2");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBeGreaterThan(0);
      expect(result.error.column).toBeGreaterThan(0);
      expect(result.error.message).toBeTruthy();
    }
  });

  it("сообщает о пустом вводе", () => {
    const result = formatYaml("   ", "2");
    expect(result.ok).toBe(false);
  });
});

describe("yamlToJson", () => {
  it("конвертирует YAML в JSON с отступом 2", () => {
    const result = yamlToJson("name: test\nitems:\n  - 1\n  - 2\n", "2");
    expect(result).toEqual({ ok: true, output: '{\n  "name": "test",\n  "items": [\n    1,\n    2\n  ]\n}' });
  });

  it("сортирует ключи при sortKeys", () => {
    const result = yamlToJson("b: 1\na: 2\n", "2", true);
    expect(result.ok && result.output.startsWith('{\n  "a":')).toBe(true);
  });

  it("возвращает ошибку с позицией", () => {
    const result = yamlToJson("\tbad: tab", "2");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBe(1);
    }
  });
});

describe("jsonToYaml", () => {
  it("конвертирует JSON в YAML", () => {
    const result = jsonToYaml('{"name":"test","items":[1,2]}', "2");
    expect(result).toEqual({ ok: true, output: "name: test\nitems:\n  - 1\n  - 2\n" });
  });

  it("возвращает ошибку JSON с позицией", () => {
    const result = jsonToYaml("{ bad json", "2");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBeGreaterThan(0);
    }
  });
});
