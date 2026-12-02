import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExpenseForm, validate } from "./ExpenseForm";

describe("validate", () => {
  const ok = { description: "Lunch", amount: "12.50", category: "food" as const, date: "2026-01-01" };

  it("accepts a valid expense", () => {
    expect(validate(ok)).toEqual({});
  });

  it.each([["0"], ["-3"], ["1.234"], ["abc"], [""]])("rejects amount %s", (amount) => {
    expect(validate({ ...ok, amount }).amount).toBeDefined();
  });

  it("requires a description", () => {
    expect(validate({ ...ok, description: " " }).description).toBe("Description is required");
  });
});

describe("<ExpenseForm />", () => {
  it("shows errors and does not submit invalid input", async () => {
    const onSubmit = vi.fn();
    render(<ExpenseForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Add expense" }));
    expect(screen.getByText("Description is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits trimmed values and resets", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ExpenseForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Description"), "  Groceries ");
    await userEvent.type(screen.getByLabelText("Amount"), "54.20");
    await userEvent.selectOptions(screen.getByLabelText("Category"), "shopping");
    await userEvent.click(screen.getByRole("button", { name: "Add expense" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Groceries", amount: "54.20", category: "shopping" }),
    );
    expect(screen.getByLabelText("Description")).toHaveValue("");
  });

  it("pre-fills when editing", () => {
    render(
      <ExpenseForm
        initial={{ id: 1, description: "Bus", amount: "2.50", category: "transport", date: "2026-01-02" }}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Description")).toHaveValue("Bus");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });
});
