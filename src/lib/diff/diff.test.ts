import { describe, expect, it } from "vitest";
import { computeDiff, renderDiffText } from "./diff";

describe("computeDiff (text mode)", () => {
  it("находит изменённую строку", () => {
    const result = computeDiff("a\nb\nc\n", "a\nx\nc\n", "text");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.added).toBe(1);
      expect(result.removed).toBe(1);
      expect(result.lines.find((line) => line.type === "removed")?.text).toBe("b");
      expect(result.lines.find((line) => line.type === "added")?.text).toBe("x");
    }
  });

  it("сообщает об идентичных текстах", () => {
    const result = computeDiff("same\n", "same\n", "text");
    expect(result.ok && result.added === 0 && result.removed === 0).toBe(true);
  });

  it("обрабатывает добавление в конце без переноса строки", () => {
    const result = computeDiff("a", "a\nb", "text");
    expect(result.ok && result.added === 1 && result.removed === 0).toBe(true);
  });
});

describe("computeDiff (json mode)", () => {
  it("игнорирует различия в форматировании", () => {
    const result = computeDiff('{ "a": 1, "b": 2 }', '{\n  "a": 1,\n  "b": 2\n}', "json");
    expect(result.ok && result.added === 0 && result.removed === 0).toBe(true);
  });

  it("находит различие значений", () => {
    const result = computeDiff('{"a":1}', '{"a":2}', "json");
    expect(result.ok && result.added === 1 && result.removed === 1).toBe(true);
  });

  it("сортировка ключей скрывает перестановку полей", () => {
    const a = '{"b": 1, "a": {"y": 1, "x": 2}}';
    const b = '{"a": {"x": 2, "y": 1}, "b": 1}';
    const unsorted = computeDiff(a, b, "json");
    expect(unsorted.ok && unsorted.added > 0).toBe(true);
    const sorted = computeDiff(a, b, "json", true);
    expect(sorted.ok && sorted.added === 0 && sorted.removed === 0).toBe(true);
  });

  it("сообщает, в каком поле ошибка", () => {
    const bad = computeDiff("{ broken", '{"a":1}', "json");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error.side).toBe("a");
  });
});

describe("renderDiffText", () => {
  it("ставит +/- маркеры", () => {
    const result = computeDiff("a\nb\n", "a\nc\n", "text");
    expect(result.ok).toBe(true);
    if (result.ok) {
      const text = renderDiffText(result.lines);
      expect(text).toContain("-b");
      expect(text).toContain("+c");
      expect(text).toContain(" a");
    }
  });
});
