import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { api } from "./api";

vi.mock("./api", () => ({
  api: { list: vi.fn(), summary: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));
// Charts need real layout measurements, which jsdom does not provide.
vi.mock("recharts", async (orig) => ({
  ...(await orig<typeof import("recharts")>()),
  ResponsiveContainer: () => null,
}));

const mocked = vi.mocked(api);
const lunch = { id: 1, description: "Lunch", amount: "12.50", category: "food" as const, date: "2026-01-15" };

beforeEach(() => {
  vi.clearAllMocks();
  mocked.list.mockResolvedValue([lunch]);
  mocked.summary.mockResolvedValue({
    total: "12.50",
    count: 1,
    average: "12.50",
    by_category: [{ category: "food", total: "12.50", count: 1 }],
    by_month: [{ month: "2026-01", total: "12.50" }],
  });
});

it("loads expenses and the summary", async () => {
  render(<App />);
  expect(await screen.findByText("Lunch")).toBeInTheDocument();
  expect(screen.getAllByText("P12.50").length).toBeGreaterThan(0);
  expect(mocked.list).toHaveBeenCalledWith({ category: "", start: "", end: "" }, 0, 10);
});

it("re-queries when a filter changes", async () => {
  render(<App />);
  await screen.findByText("Lunch");
  const [categoryFilter] = screen.getAllByLabelText("Category");
  await userEvent.selectOptions(categoryFilter, "transport");
  await waitFor(() =>
    expect(mocked.list).toHaveBeenLastCalledWith({ category: "transport", start: "", end: "" }, 0, 10),
  );
});

it("deletes after confirmation and reloads", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  mocked.remove.mockResolvedValue(undefined);
  render(<App />);
  await userEvent.click(await screen.findByRole("button", { name: "Delete Lunch" }));
  expect(mocked.remove).toHaveBeenCalledWith(1);
  await waitFor(() => expect(mocked.list).toHaveBeenCalledTimes(2));
});

it("shows API errors", async () => {
  mocked.list.mockRejectedValue(new Error("Backend is down"));
  render(<App />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Backend is down");
});
