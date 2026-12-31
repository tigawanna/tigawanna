import * as stylex from "@stylexjs/stylex";
import type { CompiledStyles } from "@stylexjs/stylex";
import { styles } from "../styles.stylex";
import { CREDIT_ROOT_ATTR, CREDIT_TITLE_ID_ATTR, DEFAULT_CREDIT_LABEL, createCreditId } from "./constants";
import { creditProfile } from "./profile";
import { creditMark, socialLinks } from "./social";
import type { CreditPosition, CreditProps, CreditRenderProps } from "./types";

/** Join StyleX atomics for a set of rules into a single `class` string. */
const cn = (...rules: CompiledStyles[]): string => stylex.props(...rules).className ?? "";

/** Shared class names, used by the HTML string renderer and by DOM adapters. */
type CreditClassKey =
  | "root"
  | "anchor"
  | "inline"
  | "trigger"
  | "backdrop"
  | "panel"
  | "panelDialog"
  | "panelSheet"
  | "header"
  | "headerMain"
  | "avatar"
  | "headerText"
  | "title"
  | "subtitle"
  | "close"
  | "brand"
  | "body"
  | "meta"
  | "socialRow"
  | "socialLink"
  | "cta";

export const creditClass: Record<CreditClassKey, string> = {
  root: cn(styles.root),
  anchor: cn(styles.anchor),
  inline: cn(styles.inline),
  trigger: cn(styles.trigger, styles.triggerHover),
  backdrop: cn(styles.backdrop),
  panel: cn(styles.panel),
  panelDialog: cn(styles.panelDialog),
  panelSheet: cn(styles.panelSheet),
  header: cn(styles.header),
  headerMain: cn(styles.headerMain),
  avatar: cn(styles.avatar),
  headerText: cn(styles.headerText),
  title: cn(styles.title),
  subtitle: cn(styles.subtitle),
  close: cn(styles.close),
  brand: cn(styles.brand),
  body: cn(styles.body),
  meta: cn(styles.meta),
  socialRow: cn(styles.socialRow),
  socialLink: cn(styles.socialLink),
  cta: cn(styles.cta),
};

const positionRules = {
  "bottom-right": styles.bottomRight,
  "bottom-left": styles.bottomLeft,
  "top-right": styles.topRight,
  "top-left": styles.topLeft,
  inline: styles.inline,
} as const;

/** Class for the trigger wrapper, kept separate so behavior can re-position it. */
export function getAnchorClass(position: CreditPosition): string {
  return position === "inline" ? creditClass.inline : cn(styles.anchor, positionRules[position]);
}

/** Fill in defaults so every renderer sees the same values. */
export function resolveProps(props: CreditProps): Required<CreditProps> {
  return {
    position: props.position ?? "bottom-right",
    label: props.label ?? DEFAULT_CREDIT_LABEL,
    defaultOpen: props.defaultOpen ?? false,
    surface: props.surface ?? "auto",
  };
}

/** Escape text interpolated into HTML attributes or text nodes. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Attributes applied to the root element by every adapter. */
export function getCreditRootAttributes(props: CreditRenderProps): Record<string, string> {
  const titleId = props.titleId ?? createCreditId();
  return {
    [CREDIT_ROOT_ATTR]: "",
    "data-test": "tigawanna-credit",
    [CREDIT_TITLE_ID_ATTR]: titleId,
    class: creditClass.root,
    ...(props.defaultOpen ? { "data-credit-open": "" } : {}),
  };
}

/** Apply root attributes to an existing DOM node (light DOM, no encapsulation). */
export function applyCreditRoot(root: HTMLElement, props: CreditRenderProps): void {
  for (const [key, value] of Object.entries(getCreditRootAttributes(props))) {
    root.setAttribute(key, value);
  }
}

/** Trigger + wrapper only. Kept separate so the panel can be toggled without re-rendering. */
export function renderCreditShellHTML(props: CreditRenderProps): string {
  return [
    `<div data-credit-anchor class="${getAnchorClass(props.position)}">`,
    `<button type="button" data-test="tigawanna-credit-trigger" aria-haspopup="dialog" aria-expanded="${props.defaultOpen}" class="${creditClass.trigger}">`,
    `${creditMark(16)}<span>${escapeHtml(props.label)}</span>`,
    `</button>`,
    `</div>`,
  ].join("");
}

/** Static profile body shown inside the dialog / sheet. */
export function renderCreditBodyHTML(): string {
  const socials = socialLinks
    .map(
      (link) =>
        `<a href="${escapeHtml(link.href)}" title="${escapeHtml(link.label)}" aria-label="${escapeHtml(link.label)}"${link.external ? ' target="_blank" rel="noopener noreferrer"' : ""} data-test="tigawanna-credit-link-${link.key}" class="${creditClass.socialLink}">${link.icon}</a>`,
    )
    .join("");

  return [
    `<p class="${creditClass.brand}">${escapeHtml(creditProfile.brand)}</p>`,
    `<p class="${creditClass.body}">${escapeHtml(creditProfile.description)}</p>`,
    `<p class="${creditClass.meta}">${escapeHtml(creditProfile.locationLabel)} ${escapeHtml(creditProfile.location)}</p>`,
    `<div class="${creditClass.socialRow}">${socials}</div>`,
    `<a href="${escapeHtml(creditProfile.links.website)}" target="_blank" rel="noopener noreferrer" data-test="tigawanna-credit-cta" class="${creditClass.cta}">Visit portfolio</a>`,
  ].join("");
}

/** Backdrop + panel. `sheet` selects the mobile bottom-sheet styles. */
export function renderCreditPanelHTML(props: CreditRenderProps, sheet: boolean): string {
  const titleId = props.titleId ?? createCreditId();
  return [
    `<button type="button" aria-label="Close credit panel" data-test="tigawanna-credit-backdrop" data-credit-backdrop class="${creditClass.backdrop}"></button>`,
    `<div role="dialog" aria-modal="true" aria-labelledby="${escapeHtml(titleId)}" data-test="${sheet ? "tigawanna-credit-sheet" : "tigawanna-credit-dialog"}" data-credit-panel class="${creditClass.panel} ${sheet ? creditClass.panelSheet : creditClass.panelDialog}">`,
    `<div class="${creditClass.header}">`,
    `<div class="${creditClass.headerMain}">`,
    `<img src="${escapeHtml(creditProfile.avatarUrl)}" alt="" width="44" height="44" decoding="async" data-test="tigawanna-credit-avatar" class="${creditClass.avatar}">`,
    `<div class="${creditClass.headerText}">`,
    `<h2 id="${escapeHtml(titleId)}" class="${creditClass.title}">${escapeHtml(creditProfile.name)}</h2>`,
    `<p class="${creditClass.subtitle}">${escapeHtml(creditProfile.role)}</p>`,
    `</div></div>`,
    `<button type="button" aria-label="Close" data-test="tigawanna-credit-close" class="${creditClass.close}">×</button>`,
    `</div>`,
    renderCreditBodyHTML(),
    `</div>`,
  ].join("");
}

/**
 * Full SSR-safe markup for the badge root's *children*.
 * The root element itself is rendered by the adapter (div / custom element).
 */
export function renderCreditHTML(props: CreditProps & { titleId?: string } = {}): string {
  const resolved = resolveProps(props);
  const titleId = props.titleId ?? createCreditId();
  const renderProps: CreditRenderProps = { ...resolved, titleId };
  const sheet = resolved.surface === "sheet";
  return [
    renderCreditShellHTML(renderProps),
    resolved.defaultOpen ? renderCreditPanelHTML(renderProps, sheet) : "",
  ].join("");
}
