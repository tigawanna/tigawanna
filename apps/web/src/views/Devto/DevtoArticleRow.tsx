"use client";

import { Button } from "@payloadcms/ui";

import type { DevtoOverviewRow } from "@/modules/devto/overview";

import { relativeDate, rowStatus, shortDate, updateReasons } from "./devto-admin-ui";
import type { DevtoRowStatus } from "./devto-admin-ui";
import styles from "./devto.module.css";

const ACTION_LABELS: Record<DevtoRowStatus, string> = {
  new: "Import",
  update: "Update",
  synced: "Re-sync",
};

type DevtoArticleRowProps = {
  row: DevtoOverviewRow;
  /** ISO time the list was loaded, used for relative dates. */
  now: string;
  adminRoute: string;
  busy: boolean;
  deletingIds: ReadonlySet<number>;
  error: string | undefined;
  onImport: (articleId: number) => void;
  onDeleteDuplicate: (blogId: number, slug: string) => void;
};

/**
 * One Dev.to article: cover, title, what (if anything) needs doing, and its actions.
 */
export function DevtoArticleRow({
  row,
  now,
  adminRoute,
  busy,
  deletingIds,
  error,
  onImport,
  onDeleteDuplicate,
}: DevtoArticleRowProps) {
  const status = rowStatus(row);

  return (
    <li className={styles.row} data-status={status} data-test="devto-article-row">
      <div className={styles.cover}>
        {row.coverUrl ? (
          // Covers can come from any host, which next/image would reject.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.coverUrl} alt="" loading="lazy" />
        ) : (
          <span aria-hidden>DEV</span>
        )}
      </div>

      <div className={styles.body}>
        <h2 className={styles.title}>{row.title}</h2>
        <p className={styles.meta}>
          <time dateTime={row.publishedAt}>{shortDate(row.publishedAt)}</time>
          <span>{relativeDate(row.publishedAt, now)}</span>
          {row.collectionId !== null ? (
            <span>{row.seriesTitle ?? "Series is created on import"}</span>
          ) : null}
        </p>
        <RowState row={row} status={status} />
        {row.duplicates.map((dup) => (
          <div key={dup.id} className={styles.duplicate}>
            <span>
              Duplicate blog: <a href={`${adminRoute}/collections/blogs/${dup.id}`}>{dup.slug}</a>
            </span>
            <button
              type="button"
              className={styles.dangerLink}
              disabled={deletingIds.has(dup.id)}
              onClick={() => onDeleteDuplicate(dup.id, dup.slug)}
              data-test="devto-delete-duplicate"
            >
              {deletingIds.has(dup.id) ? "Deleting…" : "Delete"}
            </button>
          </div>
        ))}
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}
      </div>

      <div className={styles.actions}>
        <nav className={styles.links} aria-label={`Links for ${row.title}`}>
          <a href={row.devtoUrl} target="_blank" rel="noreferrer" data-test="devto-open-article">
            Dev.to ↗
          </a>
          {row.local?.status === "published" ? (
            <a
              href={`/blogs/${row.local.slug}`}
              target="_blank"
              rel="noreferrer"
              data-test="devto-open-blog"
            >
              Site ↗
            </a>
          ) : null}
          {row.local ? (
            <a href={`${adminRoute}/collections/blogs/${row.local.id}`} data-test="devto-edit-blog">
              Edit
            </a>
          ) : null}
        </nav>
        <Button
          buttonStyle={status === "synced" ? "secondary" : "primary"}
          size="small"
          margin={false}
          disabled={busy}
          onClick={() => onImport(row.articleId)}
          extraButtonProps={{ "data-test": "devto-import-article" }}
        >
          {busy ? "Working…" : ACTION_LABELS[status]}
        </Button>
      </div>
    </li>
  );
}

/**
 * Status line: loud when there's something to do, quiet when the blog is current.
 */
function RowState({ row, status }: { row: DevtoOverviewRow; status: DevtoRowStatus }) {
  if (status === "new") {
    return <p className={styles.state}>Not in your blog yet</p>;
  }
  if (status === "update") {
    return <p className={styles.state}>{updateReasons(row).join(" · ")}</p>;
  }
  return (
    <p className={styles.state}>
      In your blog{row.local?.status === "draft" ? " as a draft" : ""}, synced{" "}
      {shortDate(row.local?.lastSyncedAt)}
      {row.canonical === "foreign" ? " · canonical points at another site" : ""}
    </p>
  );
}
