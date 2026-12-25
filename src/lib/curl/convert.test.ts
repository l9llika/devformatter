import { describe, expect, it } from "vitest";
import { convertCurl } from "./convert";

const GET_CMD = `curl 'https://api.example.com/v1/items?page=2' -H 'Accept: application/json' -H 'Authorization: Bearer token123'`;

const POST_CMD = `curl -X POST https://api.example.com/v1/users \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Alice","email":"alice@example.com"}'`;

describe("convertCurl", () => {
  it("генерирует JavaScript fetch для GET-запроса", async () => {
    const result = await convertCurl(GET_CMD, "javascript-fetch");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.output).toContain("fetch('https://api.example.com/v1/items?page=2'");
      expect(result.output).toContain("'Authorization': 'Bearer token123'");
    }
  });

  it("генерирует Node fetch для GET-запроса", async () => {
    const result = await convertCurl(GET_CMD, "node-fetch");
    expect(result.ok).toBe(true);
  });

  it("генерирует Axios для POST с телом", async () => {
    const result = await convertCurl(POST_CMD, "node-axios");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.output).toContain("axios.post");
      expect(result.output).toContain("alice@example.com");
    }
  });

  it("генерирует Python requests для POST с телом", async () => {
    const result = await convertCurl(POST_CMD, "python");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.output).toContain("import requests");
      expect(result.output).toContain("'name': 'Alice'");
    }
  });

  it("генерирует Go для POST с телом", async () => {
    const result = await convertCurl(POST_CMD, "go");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.output).toContain("func main()");
      expect(result.output).toContain("http.NewRequest");
    }
  });

  it("генерирует PHP для POST с телом", async () => {
    const result = await convertCurl(POST_CMD, "php");
    expect(result.ok).toBe(true);
  });

  it("возвращает ошибку для пустого ввода", async () => {
    const result = await convertCurl("   ", "python");
    expect(result.ok).toBe(false);
  });

  it("возвращает ошибку для мусорного ввода", async () => {
    const result = await convertCurl("не curl вообще {{{", "python");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBeTruthy();
    }
  });
});
