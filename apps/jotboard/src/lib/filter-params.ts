import { useLocation, useSearchParams } from "@solidjs/router";
import { createEffect } from "solid-js";
import { useUi } from "@/state/ui-store";

type FilterParams = Partial<Record<string, string | string[] | undefined>>;

type Filters = {
  search: string;
  tag: string | null;
  pinned: boolean;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function readFilters(params: FilterParams): Filters {
  return {
    search: first(params.q) ?? "",
    tag: first(params.tag) ?? null,
    pinned: first(params.pinned) === "1",
  };
}

/**
 * Hydrates the wall filters from the query string while on `/`, so a filtered
 * wall survives reloads, deep links and back/forward. Called once, from Shell.
 */
export function useFilterParams() {
  const ui = useUi();
  const location = useLocation();
  const [params] = useSearchParams();

  createEffect(
    () => ({ pathname: location.pathname, filters: readFilters(params) }),
    ({ pathname, filters }) => {
      if (pathname !== "/") return;
      ui.setSearch(filters.search);
      ui.setTag(filters.tag);
      ui.setPinnedOnly(filters.pinned);
    },
  );
}

/**
 * Filter actions that also write the query string. Writes happen on the
 * interaction itself rather than in an effect, so typing never fights the
 * router and the URL stays shareable.
 */
export function useFilterActions() {
  const ui = useUi();
  const location = useLocation();
  const [, setParams] = useSearchParams();

  function write(next: Filters) {
    if (location.pathname !== "/") return;
    setParams(
      { q: next.search, tag: next.tag, pinned: next.pinned ? "1" : undefined },
      { replace: true, scroll: false },
    );
  }

  function snapshot(): Filters {
    return {
      search: ui.state.search,
      tag: ui.state.activeTag,
      pinned: ui.state.pinnedOnly,
    };
  }

  return {
    setSearch: (search: string) => {
      const next = { ...snapshot(), search };
      ui.setSearch(search);
      write(next);
    },
    setTag: (tag: string | null) => {
      const next = { ...snapshot(), tag };
      ui.setTag(tag);
      write(next);
    },
    togglePinnedOnly: () => {
      const next = { ...snapshot(), pinned: !ui.state.pinnedOnly };
      ui.togglePinnedOnly();
      write(next);
    },
    clearFilters: () => {
      ui.clearFilters();
      write({ search: "", tag: null, pinned: false });
    },
  };
}

/** Link back to the wall with the filters that are still in the store. */
export function useHomeHref() {
  const ui = useUi();
  return () => {
    const params = new URLSearchParams();
    if (ui.state.search) params.set("q", ui.state.search);
    if (ui.state.activeTag) params.set("tag", ui.state.activeTag);
    if (ui.state.pinnedOnly) params.set("pinned", "1");
    const query = params.toString();
    return query ? `/?${query}` : "/";
  };
}
