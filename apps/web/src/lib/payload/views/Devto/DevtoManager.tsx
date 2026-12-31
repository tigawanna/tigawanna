"use client";

import { useEffect, useState } from "react";
import { Button, Gutter, toast, useConfig } from "@payloadcms/ui";

import type { ImportDevtoArticleResult } from "@/modules/devto/import-from-devto";
import type { DevtoOverview, DevtoOverviewRow } from "@/modules/devto/overview";

import { adminFetch } from "./devto-admin-ui";
import { DevtoArticleRow } from "./DevtoArticleRow";
import { DevtoToolbar, matchesFilter, type DevtoFilter } from "./DevtoToolbar";
import styles from "./devto.module.css";

/**
 * Returns a copy of `set` with `value` added or removed.
 */
function toggled<T>(set: ReadonlySet<T>, value: T, on: boolean): Set<T> {
  const next = new Set(set);
  if (on) next.add(value);
  else next.delete(value);
  return next;
}

/**
 * Admin Dev.to page: every published Dev.to article, newest first, with a per-article
 * import into the local blog and duplicate cleanup.
 */
export function DevtoManager() {
  const { config } = useConfig();
  const adminRoute = config.routes.admin;

  const [overview, setOverview] = useState<DevtoOverview | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<DevtoFilter>("all");
  const [query, setQuery] = useState("");
  const [busyArticles, setBusyArticles] = useState<ReadonlySet<number>>(new Set());
  const [deletingBlogs, setDeletingBlogs] = useState<ReadonlySet<number>>(new Set());
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});

  const loadOverview = async () => {
    setRefreshing(true);
    try {
      setOverview(await adminFetch<DevtoOverview>("/api/blogs/devto/overview"));
      setLoadError(null);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : "Failed to load Dev.to articles");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const patchRow = (row: DevtoOverviewRow) => {
    setOverview((current) =>
      current
        ? { ...current, rows: current.rows.map((r) => (r.articleId === row.articleId ? row : r)) }
        : current,
    );
  };

  const importArticle = async (articleId: number) => {
    setBusyArticles((ids) => toggled(ids, articleId, true));
    try {
      const result = await adminFetch<ImportDevtoArticleResult>("/api/blogs/devto/import", {
        method: "POST",
        body: { articleId },
      });
      patchRow(result.row);
      setRowErrors(({ [articleId]: _cleared, ...rest }) =>
        result.canonicalError
          ? { ...rest, [articleId]: `Imported, but canonical failed: ${result.canonicalError}` }
          : rest,
      );
      toast.success(`${result.action === "created" ? "Imported" : "Updated"} ${result.slug}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Import failed";
      setRowErrors((errors) => ({ ...errors, [articleId]: message }));
      toast.error(message);
    } finally {
      setBusyArticles((ids) => toggled(ids, articleId, false));
    }
  };

  const deleteDuplicate = async (blogId: number, slug: string) => {
    if (!window.confirm(`Delete duplicate blog "${slug}"? This can't be undone.`)) return;
    setDeletingBlogs((ids) => toggled(ids, blogId, true));
    try {
      await adminFetch(`/api/blogs/${blogId}`, { method: "DELETE" });
      setOverview((current) =>
        current
          ? {
              ...current,
              rows: current.rows.map((row) => ({
                ...row,
                duplicates: row.duplicates.filter((dup) => dup.id !== blogId),
              })),
            }
          : current,
      );
      toast.success(`Deleted ${slug}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : `Failed to delete ${slug}`);
    } finally {
      setDeletingBlogs((ids) => toggled(ids, blogId, false));
    }
  };

  if (!overview) {
    return (
      <Gutter>
        <div className={styles.page}>
          <DevtoHeader refreshing={refreshing} onRefresh={() => void loadOverview()} />
          <div className={styles.empty}>
            {loadError ? <LoadError message={loadError} /> : <p>Loading your articles…</p>}
          </div>
        </div>
      </Gutter>
    );
  }

  const { rows, config: devtoConfig } = overview;
  const needle = query.trim().toLowerCase();
  const visibleRows = rows.filter(
    (row) =>
      matchesFilter(row, filter) &&
      [row.title, row.devtoSlug, row.local?.slug ?? ""].some((text) =>
        text.toLowerCase().includes(needle),
      ),
  );

  return (
    <Gutter>
      <div className={styles.page}>
        <DevtoHeader refreshing={refreshing} onRefresh={() => void loadOverview()} />

        {loadError ? <LoadError message={loadError} /> : null}
        {devtoConfig.canonicalOrigin ? null : (
          <p className={styles.notice}>
            Importing works, but Dev.to canonical links won&apos;t be updated.{" "}
            {devtoConfig.hasApiKey
              ? "Set NEXT_PUBLIC_SITE_URL to your https site address."
              : "Set DEV_TO_KEY."}
          </p>
        )}

        <DevtoToolbar
          rows={rows}
          filter={filter}
          query={query}
          onFilterChange={setFilter}
          onQueryChange={setQuery}
        />

        {visibleRows.length === 0 ? (
          <div className={styles.empty}>
            <p>{emptyMessage(filter, needle)}</p>
          </div>
        ) : (
          <ul className={styles.list}>
            {visibleRows.map((row) => (
              <DevtoArticleRow
                key={row.articleId}
                row={row}
                now={overview.fetchedAt}
                adminRoute={adminRoute}
                busy={busyArticles.has(row.articleId)}
                deletingIds={deletingBlogs}
                error={rowErrors[row.articleId]}
                onImport={(articleId) => void importArticle(articleId)}
                onDeleteDuplicate={(blogId, slug) => void deleteDuplicate(blogId, slug)}
              />
            ))}
          </ul>
        )}
      </div>
    </Gutter>
  );
}

/**
 * Explains an empty list for the active filter / search.
 */
function emptyMessage(filter: DevtoFilter, needle: string): string {
  if (needle) return `No articles match "${needle}".`;
  if (filter === "new") return "Everything on Dev.to is already in your blog.";
  if (filter === "attention") return "Nothing needs attention.";
  return "No published articles on Dev.to yet.";
}

/**
 * Inline failure message for the article list request.
 */
function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  );
}

/**
 * Page title with the refresh and write actions.
 */
function DevtoHeader({ refreshing, onRefresh }: { refreshing: boolean; onRefresh: () => void }) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.heading}>Dev.to</h1>
        <p className={styles.subheading}>Write on Dev.to, then import it into your blog.</p>
      </div>
      <div className={styles.headerActions}>
        <Button
          buttonStyle="secondary"
          margin={false}
          disabled={refreshing}
          onClick={onRefresh}
          extraButtonProps={{ "data-test": "devto-refresh" }}
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </Button>
        <Button
          el="anchor"
          url="https://dev.to/new"
          newTab
          buttonStyle="secondary"
          margin={false}
          extraButtonProps={{ "data-test": "devto-write" }}
        >
          Write on Dev.to ↗
        </Button>
      </div>
    </header>
  );
}
