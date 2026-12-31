/** Where the trigger lives. Corners are viewport-fixed; `inline` is document flow. */
export type CreditPosition =
  | "bottom-right"
  | "bottom-left"
  | "top-right"
  | "top-left"
  /** In-flow (footer-friendly); not fixed to the viewport. */
  | "inline";

/** Overlay mode for the profile surface. */
export type CreditSurface = "auto" | "dialog" | "sheet";

/** Public props shared by every framework adapter. */
export type CreditProps = {
  position?: CreditPosition;
  label?: string;
  defaultOpen?: boolean;
  surface?: CreditSurface;
};

/** Props after defaults have been applied, with an SSR-stable dialog id. */
export type CreditRenderProps = Required<CreditProps> & {
  titleId?: string;
};
