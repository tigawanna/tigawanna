import type { JSX } from "@solidjs/web";
import { createContext, createStore, onCleanup, onSettled, useContext } from "solid-js";
import { applyTheme, loadTheme, saveTheme, type Theme } from "@/lib/theme";

type UiState = {
  search: string;
  activeTag: string | null;
  pinnedOnly: boolean;
  composerOpen: boolean;
  shortcutsOpen: boolean;
  theme: Theme;
  notice: string | null;
};

type UiActions = {
  setSearch: (value: string) => void;
  setTag: (tag: string | null) => void;
  setPinnedOnly: (pinnedOnly: boolean) => void;
  togglePinnedOnly: () => void;
  setComposerOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  clearFilters: () => void;
  toggleTheme: () => void;
  notify: (message: string) => void;
};

export type Ui = { state: UiState } & UiActions;

const UiContext = createContext<Ui>();

export function UiProvider(props: { children: JSX.Element }) {
  const initialTheme = loadTheme();
  const [state, setState] = createStore<UiState>({
    search: "",
    activeTag: null,
    pinnedOnly: false,
    composerOpen: false,
    shortcutsOpen: false,
    theme: initialTheme,
    notice: null,
  });

  let noticeTimer: number | undefined;

  onSettled(() => applyTheme(initialTheme));
  onCleanup(() => window.clearTimeout(noticeTimer));

  const value: Ui = {
    state,
    setSearch: (search) =>
      setState((draft) => {
        draft.search = search;
      }),
    setTag: (activeTag) =>
      setState((draft) => {
        draft.activeTag = activeTag;
      }),
    setPinnedOnly: (pinnedOnly) =>
      setState((draft) => {
        draft.pinnedOnly = pinnedOnly;
      }),
    togglePinnedOnly: () =>
      setState((draft) => {
        draft.pinnedOnly = !draft.pinnedOnly;
      }),
    setComposerOpen: (composerOpen) =>
      setState((draft) => {
        draft.composerOpen = composerOpen;
      }),
    setShortcutsOpen: (shortcutsOpen) =>
      setState((draft) => {
        draft.shortcutsOpen = shortcutsOpen;
      }),
    clearFilters: () =>
      setState((draft) => {
        draft.search = "";
        draft.activeTag = null;
        draft.pinnedOnly = false;
      }),
    toggleTheme: () => {
      const theme: Theme = state.theme === "dark" ? "light" : "dark";
      setState((draft) => {
        draft.theme = theme;
      });
      saveTheme(theme);
      applyTheme(theme);
    },
    notify: (notice) => {
      setState((draft) => {
        draft.notice = notice;
      });
      window.clearTimeout(noticeTimer);
      noticeTimer = window.setTimeout(
        () =>
          setState((draft) => {
            draft.notice = null;
          }),
        3200,
      );
    },
  };

  return <UiContext value={value}>{props.children}</UiContext>;
}

export function useUi(): Ui {
  const value = useContext(UiContext);
  if (!value) throw new Error("UiProvider is missing");
  return value;
}
