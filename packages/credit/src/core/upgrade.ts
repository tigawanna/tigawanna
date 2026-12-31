import { creditClass, getAnchorClass, renderCreditPanelHTML, resolveProps } from "./template";
import type { CreditProps, CreditRenderProps } from "./types";

const MOBILE_QUERY = "(max-width: 768px)";

export type CreditController = {
  /** Current open state, derived from the root's `data-credit-open` attribute. */
  getOpen(): boolean;
  /** Open or close the profile surface. */
  setOpen(next: boolean): void;
  /** Re-apply props to the existing DOM without replacing it. */
  sync(): void;
  /** Remove listeners. Safe to call more than once. */
  destroy(): void;
};

export type UpgradeOptions = {
  /** Read fresh props on every interaction (adapters can keep these in a ref/signal). */
  getProps: () => CreditProps;
  /** Must match the id rendered into the SSR markup. */
  titleId: string;
};

/** Prevents double-binding when an adapter (or React StrictMode) re-runs an effect. */
const controllers = new WeakMap<HTMLElement, CreditController>();

/**
 * Attach interactivity to markup produced by `renderCreditHTML`.
 * Works with plain DOM, the `<tigawanna-credit>` element, and framework wrappers.
 */
export function upgradeCredit(root: HTMLElement, options: UpgradeOptions): CreditController {
  controllers.get(root)?.destroy();

  let disposed = false;
  const win = typeof window === "undefined" ? null : window;
  const media = win && typeof win.matchMedia === "function" ? win.matchMedia(MOBILE_QUERY) : null;

  const getOpen = (): boolean => root.hasAttribute("data-credit-open");
  const renderProps = (): CreditRenderProps => ({
    ...resolveProps(options.getProps()),
    titleId: options.titleId,
  });
  const isSheet = (): boolean => {
    const { surface } = renderProps();
    return surface === "sheet" || (surface === "auto" && Boolean(media?.matches));
  };

  function sync(): void {
    if (disposed) return;
    const props = renderProps();
    const open = getOpen();
    const sheet = isSheet();

    const anchor = root.querySelector<HTMLElement>("[data-credit-anchor]");
    anchor?.setAttribute("class", getAnchorClass(props.position));

    const trigger = root.querySelector<HTMLButtonElement>('[data-test="tigawanna-credit-trigger"]');
    const label = trigger?.querySelector("span");
    if (label) label.textContent = props.label;
    trigger?.setAttribute("aria-expanded", String(open));

    const panel = root.querySelector<HTMLElement>("[data-credit-panel]");
    if (open) {
      if (!panel) {
        root.insertAdjacentHTML("beforeend", renderCreditPanelHTML(props, sheet));
      } else {
        panel.setAttribute("class", `${creditClass.panel} ${sheet ? creditClass.panelSheet : creditClass.panelDialog}`);
        panel.setAttribute("data-test", sheet ? "tigawanna-credit-sheet" : "tigawanna-credit-dialog");
      }
    } else {
      panel?.remove();
      root.querySelector('[data-credit-backdrop]')?.remove();
    }
  }

  function setOpen(next: boolean): void {
    if (disposed || next === getOpen()) return;
    if (next) root.setAttribute("data-credit-open", "");
    else root.removeAttribute("data-credit-open");
    sync();
    root.dispatchEvent(
      new CustomEvent(next ? "credit-open" : "credit-close", { bubbles: true, composed: true }),
    );
  }

  function onClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('[data-test="tigawanna-credit-trigger"]')) {
      setOpen(true);
      return;
    }
    if (
      target.closest('[data-test="tigawanna-credit-backdrop"]') ||
      target.closest('[data-test="tigawanna-credit-close"]')
    ) {
      setOpen(false);
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") setOpen(false);
  }

  function onMediaChange(): void {
    if (getOpen()) sync();
  }

  root.addEventListener("click", onClick);
  win?.addEventListener("keydown", onKeyDown);
  media?.addEventListener("change", onMediaChange);
  sync();

  const controller: CreditController = {
    getOpen,
    setOpen,
    sync,
    destroy() {
      if (disposed) return;
      disposed = true;
      root.removeEventListener("click", onClick);
      win?.removeEventListener("keydown", onKeyDown);
      media?.removeEventListener("change", onMediaChange);
      if (controllers.get(root) === controller) controllers.delete(root);
    },
  };

  controllers.set(root, controller);
  return controller;
}
