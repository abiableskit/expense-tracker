export const CATEGORIES = [
  "food",
  "transport",
  "housing",
  "utilities",
  "entertainment",
  "health",
  "shopping",
  "other",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Money values arrive as strings (e.g. "12.50") because the API uses exact decimals. */
export interface Expense {
  id: number;
  description: string;
  amount: string;
  category: Category;
  date: string; // YYYY-MM-DD
}

export type ExpenseInput = Omit<Expense, "id">;

export interface Filters {
  category: Category | "";
  start: string;
  end: string;
}

export interface Summary {
  total: string;
  count: number;
  average: string;
  by_category: { category: Category; total: string; count: number }[];
  by_month: { month: string; total: string }[];
}
