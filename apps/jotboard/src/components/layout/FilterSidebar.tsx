import { createMemo, For, Show } from "solid-js";
import { Icon } from "@/components/icons";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Shortcut } from "@/components/ui/Shortcut";
import { useFilterActions } from "@/lib/filter-params";
import { useData } from "@/state/data";
import { useUi } from "@/state/ui-store";

export function FilterSidebar() {
  const ui = useUi();
  const data = useData();
  const filters = useFilterActions();

  const tags = createMemo(() => {
    const counts = new Map<string, number>();
    for (const project of data.projects) {
      for (const tag of project.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  });
  const hasFilters = () =>
    ui.state.pinnedOnly || ui.state.activeTag !== null || ui.state.search.trim() !== "";

  return (
    <>
      <SidebarContent>
        <SidebarGroup>
          <button
            type="button"
            class="sidebar-new"
            onClick={() => ui.setComposerOpen(true)}
            data-test="new-project-button"
          >
            <Icon name="plus" size={15} />
            <span class="flex-1 text-left">New project</span>
            <Shortcut hotkey="Mod+N" />
          </button>
        </SidebarGroup>

        <SidebarGroup>
          <div class="relative">
            <span class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Icon name="search" size={14} />
            </span>
            <input
              type="search"
              class="sidebar-search h-9 w-full rounded-lg border border-border bg-background pl-8 pr-2 text-[12px] outline-none placeholder:text-muted-foreground focus:border-ring"
              placeholder="Search projects…"
              value={ui.state.search}
              onInput={(event) => filters.setSearch(event.currentTarget.value)}
              data-test="search-input"
            />
          </div>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Show</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                active={ui.state.pinnedOnly}
                onClick={filters.togglePinnedOnly}
                test="filter-pinned"
              >
                <Icon name="pin" size={15} />
                <span>Pinned only</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tags</SidebarGroupLabel>
          <SidebarMenu>
            <For each={tags()}>
              {([tag, count]) => (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    active={ui.state.activeTag === tag}
                    onClick={() => filters.setTag(ui.state.activeTag === tag ? null : tag)}
                    test={`filter-tag-${tag}`}
                  >
                    <span class="sidebar-hash">#</span>
                    <span class="min-w-0 flex-1 truncate">{tag}</span>
                    <span class="sidebar-count">{count}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </For>
          </SidebarMenu>
          <Show when={tags().length === 0}>
            <p class="sidebar-empty">No tags yet.</p>
          </Show>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <button
          type="button"
          class="sidebar-clear"
          onClick={filters.clearFilters}
          disabled={!hasFilters()}
          data-test="clear-filters"
        >
          Clear filters
        </button>
      </SidebarFooter>
    </>
  );
}
