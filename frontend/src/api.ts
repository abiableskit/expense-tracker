import type { Expense, ExpenseInput, Filters, Summary } from "./types";

// "/api" by default: nginx forwards it to the back end, so the browser sees one address and there are no CORS problems.
const BASE = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// Every call goes through here, so errors are handled one way everywhere and the user sees the API's own message.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") message = body.detail;
      else if (Array.isArray(body.detail))
        message = body.detail.map((d: { msg: string }) => d.msg).join("; ");
    } catch {
      // response was not JSON; keep the generic message
    }
    throw new ApiError(res.status, message);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// Builds ?category=food&start=... and leaves out empty filters, so the API only gets what the user set.
export function toQuery(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") q.set(key, String(value));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const api = {
  list: (filters: Filters, offset: number, limit: number) =>
    request<Expense[]>(`/expenses${toQuery({ ...filters, offset, limit })}`),
  summary: (filters: Filters) => request<Summary>(`/expenses/summary${toQuery({ ...filters })}`),
  create: (input: ExpenseInput) =>
    request<Expense>("/expenses", { method: "POST", body: JSON.stringify(input) }),
  update: (id: number, input: Partial<ExpenseInput>) =>
    request<Expense>(`/expenses/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/expenses/${id}`, { method: "DELETE" }),
};
