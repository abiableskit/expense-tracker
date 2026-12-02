import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { capitalize, formatMoney, formatMonth } from "../format";
import type { Category, Summary } from "../types";

const COLORS: Record<Category, string> = {
  food: "#2563eb",
  transport: "#0891b2",
  housing: "#7c3aed",
  utilities: "#db2777",
  entertainment: "#ea580c",
  health: "#16a34a",
  shopping: "#ca8a04",
  other: "#64748b",
};

export function SummaryPanel({ summary }: { summary: Summary | null }) {
  if (!summary) return null;
  const top = summary.by_category[0];
  const months = summary.by_month.map((m) => ({ month: formatMonth(m.month), total: Number(m.total) }));
  const cats = summary.by_category.map((c) => ({ ...c, value: Number(c.total) }));

  return (
    <>
      <section className="stats" aria-label="Summary">
        <Stat label="Total spent" value={formatMoney(summary.total)} />
        <Stat label="Expenses" value={String(summary.count)} />
        <Stat label="Average" value={formatMoney(summary.average)} />
        <Stat label="Top category" value={top ? capitalize(top.category) : "—"} />
      </section>

      {summary.count > 0 && (
        <section className="charts">
          <div className="card">
            <h2>Monthly spending</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={months}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} />
                <YAxis tickFormatter={(v: number) => `P${v.toLocaleString("en-BW")}`} width={70} tickLine={false} />
                <Tooltip formatter={(v) => formatMoney(Number(v))} />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h2>By category</h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={cats} dataKey="value" nameKey="category" innerRadius={55} outerRadius={90}>
                  {cats.map((c) => (
                    <Cell key={c.category} fill={COLORS[c.category]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, name) => [formatMoney(Number(v)), capitalize(String(name))]} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="legend">
              {cats.map((c) => (
                <li key={c.category}>
                  <span className="swatch" style={{ background: COLORS[c.category] }} />
                  {capitalize(c.category)} <span className="muted">{formatMoney(c.total)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
