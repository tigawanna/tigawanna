/**
 * Framework-free entry: shared data, SSR markup and behavior.
 * No React, Solid, Svelte or Astro runtime is pulled in by this subpath.
 */
export { creditProfile, type CreditProfile, type CreditLinkKey } from "./core/profile";
export {
  CREDIT_ELEMENT_TAG,
  CREDIT_ROOT_ATTR,
  CREDIT_TITLE_ID_ATTR,
  DEFAULT_CREDIT_LABEL,
  createCreditId,
} from "./core/constants";
export type { CreditPosition, CreditProps, CreditRenderProps, CreditSurface } from "./core/types";
export {
  applyCreditRoot,
  creditClass,
  escapeHtml,
  getAnchorClass,
  getCreditRootAttributes,
  renderCreditBodyHTML,
  renderCreditHTML,
  renderCreditPanelHTML,
  renderCreditShellHTML,
  resolveProps,
} from "./core/template";
export { upgradeCredit, type CreditController, type UpgradeOptions } from "./core/upgrade";
