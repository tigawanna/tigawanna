"use client";

import type { DevtoOverviewRow } from "@/modules/devto/overview";

import { needsAttention } from "./devto-admin-ui";
import styles from "./devto.module.css";

export type DevtoFilter = "all" | "new" | "attention";

const FILTERS: { value: DevtoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "Not imported" },
  { value: "attention", label: "Needs attention" },
];

/**
 * Whether a row belongs under a filter tab.
 */
export function matchesFilter(row: DevtoOverviewRow, filter: DevtoFilter): boolean {
  if (filter === "new") return row.sync === "missing";
  if (filter === "attention") return needsAttention(row);
  return true;
}

type DevtoToolbarProps = {
  rows: DevtoOverviewRow[];
  filter: DevtoFilter;
  query: string;
  onFilterChange: (filter: DevtoFilter) => void;
  onQueryChange: (query: string) => void;
};

/**
 * Filter tabs with counts, plus search.
 */
export function DevtoToolbar({
  rows,
  filter,
  query,
  onFilterChange,
  onQueryChange,
}: DevtoToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Filter articles">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={styles.filter}
            aria-pressed={filter === value}
            onClick={() => onFilterChange(value)}
            data-test={`devto-filter-${value}`}
          >
            {label}
            <span className={styles.count}>
              {rows.filter((row) => matchesFilter(row, value)).length}
            </span>
          </button>
        ))}
      </div>
      <input
        type="search"
        className={styles.search}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search articles…"
        aria-label="Search articles"
        data-test="devto-search"
      />
    </div>
  );
}
