import type { JSX } from "@solidjs/web";
import { createContext, createSignal, Show, useContext } from "solid-js";
import { useHotkeys } from "@/lib/use-hotkeys";

type SidebarContextValue = {
  open: () => boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const SidebarContext = createContext<SidebarContextValue>();

export function useSidebar(): SidebarContextValue {
  const value = useContext(SidebarContext);
  if (!value) throw new Error("SidebarProvider is missing");
  return value;
}

/** Solid 2 port of the starter's collapsible sidebar; no external deps. */
export function SidebarProvider(props: { children: JSX.Element }) {
  const isMobile =
    typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;
  const stored = typeof window !== "undefined" ? window.localStorage.getItem("jotboard:sidebar") : null;
  const [open, setOpenSignal] = createSignal(!isMobile && stored !== "closed");
  const setOpen = (value: boolean) => {
    setOpenSignal(value);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("jotboard:sidebar", value ? "open" : "closed");
      } catch {
        // storage can be unavailable in private mode; the sidebar still works
      }
    }
  };
  return (
    <SidebarContext value={{ open, setOpen, toggle: () => setOpen(!open()) }}>
      {props.children}
    </SidebarContext>
  );
}

export function SidebarTrigger(props: { class?: string; test?: string; children?: JSX.Element }) {
  const sidebar = useSidebar();
  return (
    <button
      type="button"
      class={`sidebar-trigger ${props.class ?? ""}`}
      onClick={sidebar.toggle}
      aria-label="Toggle sidebar"
      aria-expanded={sidebar.open() ? "true" : "false"}
      data-test={props.test}
    >
      {props.children}
    </button>
  );
}

export function Sidebar(props: { children: JSX.Element; footer?: JSX.Element }) {
  const sidebar = useSidebar();
  useHotkeys(() => [
    { hotkey: "Mod+B", callback: sidebar.toggle },
    {
      hotkey: "Escape",
      callback: () => {
        if (!sidebar.open()) return;
        const overlay = document.querySelector(
          '[data-slot="dialog-content"][data-open], [data-slot="popover-content"][data-open], [data-slot="menu-content"][data-open]',
        );
        if (overlay) return;
        const isMobile = window.matchMedia("(max-width: 1023px)").matches;
        const active = document.activeElement;
        if (
          !isMobile &&
          active instanceof HTMLElement &&
          (active.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName))
        ) {
          return;
        }
        sidebar.setOpen(false);
      },
    },
  ]);
  return (
    <>
      <aside class="sidebar" data-state={sidebar.open() ? "expanded" : "collapsed"} data-test="app-sidebar">
        <div class="sidebar-top">
          <span class="sidebar-brand" data-test="sidebar-brand">
            <img src="/favicon.svg" alt="" class="h-7 w-7 shrink-0" />
            <Show when={sidebar.open()}>
              <span>Jotboard</span>
            </Show>
          </span>
        </div>

        <Show when={sidebar.open()} fallback={<div class="sidebar-collapsed-space" />}>
          <div class="sidebar-content">{props.children}</div>
        </Show>

        <div class="sidebar-bottom">{props.footer}</div>
      </aside>
      <Show when={sidebar.open()}>
        <button
          type="button"
          class="sidebar-backdrop"
          onClick={() => sidebar.setOpen(false)}
          aria-label="Close sidebar"
          tabindex={-1}
          data-open="true"
        />
      </Show>
    </>
  );
}

export function SidebarHeader(props: { children: JSX.Element }) {
  return <div class="sidebar-header">{props.children}</div>;
}

export function SidebarContent(props: { children: JSX.Element }) {
  return <div class="sidebar-content-inner">{props.children}</div>;
}

export function SidebarFooter(props: { children: JSX.Element }) {
  return <div class="sidebar-footer">{props.children}</div>;
}

export function SidebarGroup(props: { children: JSX.Element }) {
  return <div class="sidebar-group">{props.children}</div>;
}

export function SidebarGroupLabel(props: { children: JSX.Element }) {
  return <div class="sidebar-group-label">{props.children}</div>;
}

export function SidebarMenu(props: { children: JSX.Element }) {
  return <div class="sidebar-menu">{props.children}</div>;
}

export function SidebarMenuItem(props: { children: JSX.Element }) {
  return <div class="sidebar-menu-item">{props.children}</div>;
}

export function SidebarMenuButton(props: {
  href?: string;
  active?: boolean;
  onClick?: () => void;
  title?: string;
  test?: string;
  children: JSX.Element;
}) {
  return (
    <Show
      when={props.href}
      fallback={
        <button
          type="button"
          class="sidebar-menu-button"
          data-active={props.active ? "true" : "false"}
          data-test={props.test}
          title={props.title}
          aria-pressed={props.active ? "true" : "false"}
          onClick={props.onClick}
        >
          {props.children}
        </button>
      }
    >
      {(href) => (
        <a
          href={href()}
          class="sidebar-menu-button"
          data-active={props.active ? "true" : "false"}
          data-test={props.test}
          title={props.title}
          aria-current={props.active ? "page" : undefined}
        >
          {props.children}
        </a>
      )}
    </Show>
  );
}
