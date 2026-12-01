import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiFetch, postLead } from "./client";

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("apiFetch", () => {
  it("returns the parsed body and prefixes /api/v1", async () => {
    const fetchMock = vi.fn<Fetch>(() => json(200, { status: "ok" }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await apiFetch("/health")).toEqual({ status: "ok" });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/v1/health");
  });

  it("turns a 422 detail list into a readable ApiError", async () => {
    vi.stubGlobal("fetch", () =>
      json(422, { detail: [{ msg: "Value error, WhatsApp inválido: informe DDD e número" }] }),
    );
    await expect(apiFetch("/leads")).rejects.toMatchObject({
      status: 422,
      message: "WhatsApp inválido: informe DDD e número",
    });
  });

  it("uses the string detail of a 503", async () => {
    vi.stubGlobal("fetch", () => json(503, { detail: "Não foi possível salvar agora." }));
    await expect(apiFetch("/leads")).rejects.toThrow("Não foi possível salvar agora.");
  });

  it("maps a network failure to status 0", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("failed")));
    await expect(apiFetch("/x")).rejects.toMatchObject({ status: 0 });
  });

  it("aborts after the timeout", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          );
        }),
    );
    const pending = apiFetch("/slow");
    const assertion = expect(pending).rejects.toBeInstanceOf(ApiError);
    await vi.advanceTimersByTimeAsync(10_001);
    await assertion;
  });
});

describe("postLead", () => {
  it("POSTs JSON to /leads", async () => {
    const fetchMock = vi.fn<Fetch>(() => json(200, { ok: true, id: "1" }));
    vi.stubGlobal("fetch", fetchMock);
    await postLead({
      nome: "Ana",
      whatsapp: "83999991234",
      lgpd_opt_in: true,
      cidade_slug: "joao-pessoa-pb",
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/v1/leads");
    expect(init?.method).toBe("POST");
  });
});
