import { Icon } from "./Icon";
import { capitalize, formatDate, formatMoney } from "../format";
import type { Expense } from "../types";

interface Props {
  expenses: Expense[];
  loading: boolean;
  page: number;
  hasNext: boolean;
  onPage: (page: number) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export function ExpenseTable({ expenses, loading, page, hasNext, onPage, onEdit, onDelete }: Props) {
  return (
    <section className="card" aria-busy={loading}>
      <h2>Expenses</h2>
      {expenses.length === 0 && !loading ? (
        <p className="muted">No expenses match these filters yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th className="num">Amount</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{formatDate(e.date)}</td>
                  <td>{e.description}</td>
                  <td>
                    <span className={`tag tag-${e.category}`}>{capitalize(e.category)}</span>
                  </td>
                  <td className="num">{formatMoney(e.amount)}</td>
                  <td className="row-actions">
                    <button className="link" onClick={() => onEdit(e)} aria-label={`Edit ${e.description}`}>
                      Edit
                    </button>
                    <button
                      className="link danger"
                      onClick={() => onDelete(e)}
                      aria-label={`Delete ${e.description}`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <nav className="pager" aria-label="Pagination">
        <button className="secondary" disabled={page === 0 || loading} onClick={() => onPage(page - 1)}>
          <Icon name="chevron-left" size={16} /> Previous
        </button>
        <span className="muted">Page {page + 1}</span>
        <button className="secondary" disabled={!hasNext || loading} onClick={() => onPage(page + 1)}>
          Next <Icon name="chevron-right" size={16} />
        </button>
      </nav>
    </section>
  );
}
