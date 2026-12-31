import {
  CREDIT_ELEMENT_TAG,
  CREDIT_TITLE_ID_ATTR,
  createCreditId,
} from "./core/constants";
import { applyCreditRoot, renderCreditHTML, resolveProps } from "./core/template";
import type { CreditPosition, CreditProps, CreditRenderProps, CreditSurface } from "./core/types";
import { upgradeCredit, type CreditController } from "./core/upgrade";

const isPosition = (value: string | null): value is CreditPosition =>
  value === "bottom-right" ||
  value === "bottom-left" ||
  value === "top-right" ||
  value === "top-left" ||
  value === "inline";

const isSurface = (value: string | null): value is CreditSurface =>
  value === "auto" || value === "dialog" || value === "sheet";

/** Reflect a property assignment to an attribute, removing it for nullish values. */
function reflectAttribute(
  element: HTMLElement,
  name: string,
  value: string | null | undefined,
): void {
  if (value === null || value === undefined) element.removeAttribute(name);
  else element.setAttribute(name, String(value));
}

/**
 * Light-DOM custom element. Keeping children in the light DOM means the published
 * StyleX `styles.css` and host CSS variables cascade exactly as they do for React.
 */
export class TigawannaCreditElement extends HTMLElement {
  static readonly observedAttributes: readonly string[] = [
    "position",
    "label",
    "default-open",
    "open",
    "surface",
  ];

  #controller: CreditController | null = null;
  #titleId: string = createCreditId();
  #mounted = false;

  /**
   * Solid sets DOM properties (not attributes) on custom elements, so these
   * accessors reflect property writes back to the attributes the core reads.
   */
  get position(): string | null {
    return this.getAttribute("position");
  }
  set position(value: string | null | undefined) {
    reflectAttribute(this, "position", value);
  }

  get label(): string | null {
    return this.getAttribute("label");
  }
  set label(value: string | null | undefined) {
    reflectAttribute(this, "label", value);
  }

  get surface(): string | null {
    return this.getAttribute("surface");
  }
  set surface(value: string | null | undefined) {
    reflectAttribute(this, "surface", value);
  }

  get defaultOpen(): boolean {
    return this.hasAttribute("default-open");
  }
  set defaultOpen(value: boolean | string | null | undefined) {
    const present = value === true || (typeof value === "string" && value !== "false");
    if (present) this.setAttribute("default-open", "");
    else this.removeAttribute("default-open");
  }

  connectedCallback(): void {
    if (this.#mounted) return;
    this.#mounted = true;

    // An SSR'd instance already carries an id and markup; adopt both instead of replacing them.
    this.#titleId = this.getAttribute(CREDIT_TITLE_ID_ATTR) ?? this.#titleId;
    const props = this.#props();
    applyCreditRoot(this, { ...props, titleId: this.#titleId });
    if (!this.childElementCount) {
      this.innerHTML = renderCreditHTML({ ...props, titleId: this.#titleId });
    }
    this.#bind();
  }

  disconnectedCallback(): void {
    this.#controller?.destroy();
    this.#controller = null;
    this.#mounted = false;
  }

  attributeChangedCallback(): void {
    if (!this.#mounted) return;
    const wasOpen = this.hasAttribute("data-credit-open");

    // Rebuilding the shell is fine here: attribute changes are prop changes, not user toggles.
    this.#controller?.destroy();
    const props = this.#props();
    this.innerHTML = renderCreditHTML({
      ...props,
      defaultOpen: wasOpen,
      titleId: this.#titleId,
    });
    if (wasOpen) this.setAttribute("data-credit-open", "");
    applyCreditRoot(this, { ...props, titleId: this.#titleId });
    this.#bind();
  }

  /** Programmatic open, also available to framework adapters via a ref. */
  open(): void {
    this.#controller?.setOpen(true);
  }

  /** Programmatic close. */
  close(): void {
    this.#controller?.setOpen(false);
  }

  #props(): CreditRenderProps {
    const raw: CreditProps = {
      position: isPosition(this.getAttribute("position")) ? (this.getAttribute("position") as CreditPosition) : undefined,
      label: this.getAttribute("label") ?? undefined,
      defaultOpen: this.hasAttribute("default-open") || this.hasAttribute("open"),
      surface: isSurface(this.getAttribute("surface")) ? (this.getAttribute("surface") as CreditSurface) : undefined,
    };
    return resolveProps(raw);
  }

  #bind(): void {
    this.#controller = upgradeCredit(this, {
      getProps: () => this.#props(),
      titleId: this.#titleId,
    });
  }
}

/** Register the element once. Safe to call repeatedly (including from every adapter). */
export function defineCreditElement(tagName: string = CREDIT_ELEMENT_TAG): void {
  if (typeof customElements === "undefined") return;
  if (!customElements.get(tagName)) customElements.define(tagName, TigawannaCreditElement);
}

// Register on import so `import "@tigawanna/credit/element"` is enough.
// No-op during SSR (`customElements` is undefined).
defineCreditElement();

export { CREDIT_ELEMENT_TAG } from "./core/constants";
export type { CreditPosition, CreditProps, CreditRenderProps, CreditSurface } from "./core/types";
