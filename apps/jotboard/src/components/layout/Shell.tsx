import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { FilterSidebar } from "@/components/layout/FilterSidebar";
import { ProjectSidebar } from "@/components/layout/ProjectSidebar";
import { ShortcutsDialog } from "@/components/layout/ShortcutsDialog";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { UserMenu } from "@/components/layout/UserMenu";
import { Icon } from "@/components/icons";
import { Sidebar, useSidebar } from "@/components/ui/sidebar";
import { Shortcut } from "@/components/ui/Shortcut";
import { useFilterParams, useHomeHref } from "@/lib/filter-params";
import { type HotkeyDef, useHotkeys } from "@/lib/use-hotkeys";
import { useUi } from "@/state/ui-store";

export function Shell(props: { children: JSX.Element }) {
  const ui = useUi();
  const location = useLocation();
  const sidebar = useSidebar();
  const homeHref = useHomeHref();
  useFilterParams();
  const onHome = () => location.pathname === "/";

  useHotkeys(() => {
    const defs: HotkeyDef[] = [
      { hotkey: "Mod+/", callback: () => ui.setShortcutsOpen(true) },
    ];
    if (onHome()) {
      defs.push(
        {
          hotkey: "Mod+K",
          callback: () => {
            const input = document.querySelector<HTMLInputElement>('[data-test="search-input"]');
            input?.focus();
            input?.select();
          },
        },
        { hotkey: "Mod+N", callback: () => ui.setComposerOpen(true) },
      );
    }
    return defs;
  });

  return (
    <div class="app-shell">
      <Sidebar
        footer={
          <div class="sidebar-bottom-actions">
            <UserMenu />
            <button
              type="button"
              class="sidebar-footer-action"
              onClick={() => ui.setShortcutsOpen(true)}
              title="Keyboard shortcuts"
              aria-label="Keyboard shortcuts"
              data-test="open-shortcuts"
            >
              <Icon name="keyboard" size={16} />
              <span class="hidden lg:inline">Shortcuts</span>
              <Shortcut hotkey="Mod+/" />
            </button>
            <ThemeToggle />
          </div>
        }
      >
        <Show when={onHome()} fallback={<ProjectSidebar />}>
          <FilterSidebar />
        </Show>
      </Sidebar>

      <div class="mobile-topbar">
        <a href={homeHref()} class="floating-logo" title="All projects" aria-label="All projects" data-test="floating-logo">
          Jotboard
        </a>
        <button
          type="button"
          class="mobile-sidebar-trigger"
          onClick={sidebar.toggle}
          title="Toggle sidebar"
          aria-label="Toggle sidebar"
          data-test="mobile-sidebar-trigger"
        >
          <Icon name="sidebar" size={17} />
        </button>
      </div>

      <div class="app-content">
        <main class="mx-auto w-full max-w-[1600px] px-4 pb-10 pt-16 lg:px-8">{props.children}</main>

        <Show when={ui.state.notice}>
          {(message) => (
            <div
              class="toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-border bg-popover px-4 py-2.5 text-sm text-popover-foreground shadow-xl"
              role="status"
              data-test="toast"
            >
              {message()}
            </div>
          )}
        </Show>

        <ShortcutsDialog />
      </div>
    </div>
  );
}
