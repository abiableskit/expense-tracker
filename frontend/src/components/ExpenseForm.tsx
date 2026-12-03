import { type FormEvent, useState } from "react";
import { capitalize, todayIso } from "../format";
import { CATEGORIES, type Category, type Expense, type ExpenseInput } from "../types";

interface Props {
  initial?: Expense;
  onSubmit: (input: ExpenseInput) => Promise<void>;
  onCancel?: () => void;
}

type Errors = Partial<Record<keyof ExpenseInput, string>>;

// These rules mirror the back end's, so the user sees mistakes instantly. The back end still checks again,
// because anyone can call the API directly.
export function validate(input: ExpenseInput): Errors {
  const errors: Errors = {};
  if (!input.description.trim()) errors.description = "Description is required";
  else if (input.description.length > 200) errors.description = "Keep it under 200 characters";
  if (!/^\d+(\.\d{1,2})?$/.test(input.amount) || Number(input.amount) <= 0)
    errors.amount = "Enter a positive amount with up to 2 decimals";
  if (!input.date) errors.date = "Pick a date";
  return errors;
}

const empty = (): ExpenseInput => ({
  description: "",
  amount: "",
  category: "food",
  date: todayIso(),
});

export function ExpenseForm({ initial, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<ExpenseInput>(
    initial
      ? {
          description: initial.description,
          amount: initial.amount,
          category: initial.category,
          date: initial.date,
        }
      : empty(),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ExpenseInput>(key: K, value: ExpenseInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const input = { ...values, description: values.description.trim() };
    const found = validate(input);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initial) setValues(empty());
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate aria-label="Expense form">
      <h2>{initial ? "Edit expense" : "Add expense"}</h2>

      <label>
        Description
        <input
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          aria-invalid={!!errors.description}
          placeholder="e.g. Groceries"
        />
        {errors.description && <span className="error">{errors.description}</span>}
      </label>

      <div className="row">
        <label>
          Amount
          <input
            inputMode="decimal"
            value={values.amount}
            onChange={(e) => set("amount", e.target.value)}
            aria-invalid={!!errors.amount}
            placeholder="0.00"
          />
          {errors.amount && <span className="error">{errors.amount}</span>}
        </label>

        <label>
          Date
          <input
            type="date"
            value={values.date}
            onChange={(e) => set("date", e.target.value)}
            aria-invalid={!!errors.date}
          />
          {errors.date && <span className="error">{errors.date}</span>}
        </label>
      </div>

      <label>
        Category
        <select
          value={values.category}
          onChange={(e) => set("category", e.target.value as Category)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {capitalize(c)}
            </option>
          ))}
        </select>
      </label>

      <div className="actions">
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : initial ? "Save changes" : "Add expense"}
        </button>
      </div>
    </form>
  );
}
