import { ApiError, api, toQuery } from "./api";

const filters = { category: "food" as const, start: "", end: "2026-02-01" };

function mockFetch(status: number, body?: unknown) {
  const fn = vi.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: () => (body === undefined ? Promise.reject(new Error("no body")) : Promise.resolve(body)),
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("toQuery", () => {
  it("skips empty values", () => {
    expect(toQuery({ category: "food", start: "", offset: 0 })).toBe("?category=food&offset=0");
    expect(toQuery({ start: "" })).toBe("");
  });
});

describe("api", () => {
  it("builds list URLs with filters and paging", async () => {
    const fetch = mockFetch(200, []);
    await api.list(filters, 20, 10);
    expect(fetch).toHaveBeenCalledWith(
      "/api/expenses?category=food&end=2026-02-01&offset=20&limit=10",
      expect.objectContaining({ headers: { "Content-Type": "application/json" } }),
    );
  });

  it("sends JSON when creating", async () => {
    const fetch = mockFetch(201, { id: 1 });
    await api.create({ description: "Tea", amount: "3.20", category: "food", date: "2026-01-01" });
    const [, init] = fetch.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toMatchObject({ amount: "3.20" });
  });

  it("returns undefined for 204 responses", async () => {
    mockFetch(204);
    await expect(api.remove(3)).resolves.toBeUndefined();
  });

  it("surfaces FastAPI error messages", async () => {
    mockFetch(404, { detail: "Expense 9 not found" });
    await expect(api.remove(9)).rejects.toEqual(new ApiError(404, "Expense 9 not found"));

    mockFetch(422, { detail: [{ msg: "amount must be > 0" }, { msg: "bad date" }] });
    await expect(api.summary(filters)).rejects.toThrow("amount must be > 0; bad date");
  });
});
