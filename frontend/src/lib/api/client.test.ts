import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient, setAccessToken, setOnAuthFailure } from "./client";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function setup(refresh: () => Response) {
  const failed = vi.fn();
  setOnAuthFailure(failed);
  setAccessToken("old");
  const sent: Array<{ auth: string | null; body: unknown }> = [];
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    if (url.endsWith("/auth/refresh")) return refresh();
    const auth = new Headers(init.headers).get("Authorization");
    sent.push({ auth, body: init.body });
    return auth === "Bearer new" ? json(200, { data: { ok: true } }) : json(401, { message: "expired" });
  });
  vi.stubGlobal("fetch", fetchMock);
  return { failed, sent, fetchMock };
}

afterEach(() => vi.unstubAllGlobals());

describe("expired access token", () => {
  it("refreshes and sends a form again instead of signing out", async () => {
    const { failed, sent } = setup(() => json(200, { data: { accessToken: "new" } }));
    await expect(apiClient.post("/jobs", { title: "Tap" })).resolves.toEqual({ ok: true });
    expect(sent.map((s) => s.auth)).toEqual(["Bearer old", "Bearer new"]);
    expect(sent[1]!.body).toBe(sent[0]!.body);
    expect(failed).not.toHaveBeenCalled();
  });

  it.each([429, 503])("keeps the person signed in when refresh answers %i", async (status) => {
    const { failed } = setup(() => json(status, {}));
    await expect(apiClient.get("/jobs")).rejects.toThrow();
    expect(failed).not.toHaveBeenCalled();
  });

  it("signs out when the session is refused", async () => {
    const { failed } = setup(() => json(401, {}));
    await expect(apiClient.get("/jobs")).rejects.toThrow();
    expect(failed).toHaveBeenCalledOnce();
  });

  it("refreshes once for several requests", async () => {
    const { fetchMock } = setup(() => json(200, { data: { accessToken: "new" } }));
    await Promise.all([apiClient.get("/a"), apiClient.get("/b"), apiClient.get("/c")]);
    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/auth/refresh"))).toHaveLength(1);
  });
});
