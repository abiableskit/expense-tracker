import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseTable } from "./components/ExpenseTable";
import { FilterBar, NO_FILTERS } from "./components/FilterBar";
import { Icon } from "./components/Icon";
import { SummaryPanel } from "./components/SummaryPanel";
import type { Expense, ExpenseInput, Filters, Summary } from "./types";

export const PAGE_SIZE = 10;

export default function App() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(0);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // I fetch the page of expenses and the summary at the same time, so the page loads faster.
      const [list, sum] = await Promise.all([
        api.list(filters, page * PAGE_SIZE, PAGE_SIZE),
        api.summary(filters),
      ]);
      setExpenses(list);
      setSummary(sum);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    load();
  }, [load]);

  // New filters start back at page 1; otherwise you could land on an empty page 5.
  function changeFilters(next: Filters) {
    setFilters(next);
    setPage(0);
  }

  // After any change I reload from the server, so the table and the totals can never disagree.
  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      setError(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  const create = (input: ExpenseInput) => run(() => api.create(input));
  const update = (input: ExpenseInput) =>
    run(async () => {
      await api.update(editing!.id, input);
      setEditing(null);
    });
  const remove = (e: Expense) => {
    if (window.confirm(`Delete "${e.description}"?`)) run(() => api.remove(e.id));
  };

  return (
    <div className="app">
      <header>
        <h1 className="brand">
          <span className="brand-mark"><Icon name="wallet" size={20} /></span>
          Expense Tracker
        </h1>
        <FilterBar filters={filters} onChange={changeFilters} />
      </header>

      {error && (
        <div className="alert" role="alert">
          {error}
          <button className="link icon-button" onClick={() => setError(null)} aria-label="Dismiss error">
            <Icon name="x" />
          </button>
        </div>
      )}

      <SummaryPanel summary={summary} />

      <main className="layout">
        <ExpenseTable
          expenses={expenses}
          loading={loading}
          page={page}
          hasNext={expenses.length === PAGE_SIZE}
          onPage={setPage}
          onEdit={setEditing}
          onDelete={remove}
        />
        {editing ? (
          <ExpenseForm
            key={editing.id}
            initial={editing}
            onSubmit={update}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <ExpenseForm key="new" onSubmit={create} />
        )}
      </main>
    </div>
  );
}
