import { capitalize } from "../format";
import { CATEGORIES, type Category, type Filters } from "../types";

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export const NO_FILTERS: Filters = { category: "", start: "", end: "" };

export function FilterBar({ filters, onChange }: Props) {
  const active = filters.category || filters.start || filters.end;
  return (
    <div className="filters" role="search">
      <label>
        Category
        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value as Category | "" })}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {capitalize(c)}
            </option>
          ))}
        </select>
      </label>
      <label>
        From
        <input
          type="date"
          value={filters.start}
          max={filters.end || undefined}
          onChange={(e) => onChange({ ...filters, start: e.target.value })}
        />
      </label>
      <label>
        To
        <input
          type="date"
          value={filters.end}
          min={filters.start || undefined}
          onChange={(e) => onChange({ ...filters, end: e.target.value })}
        />
      </label>
      {active && (
        <button className="link" onClick={() => onChange(NO_FILTERS)}>
          Clear filters
        </button>
      )}
    </div>
  );
}
