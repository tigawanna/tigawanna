import { creditProfile } from "./profile";

/** Default floating trigger copy. */
export const DEFAULT_CREDIT_LABEL: string = `Built with ❤️ by ${creditProfile.brand}`;

/** Custom element tag name. */
export const CREDIT_ELEMENT_TAG = "tigawanna-credit";

/** Attribute that marks the host root (also used by the CSS dark-mode bridge). */
export const CREDIT_ROOT_ATTR = "data-tigawanna-credit";

/** Attribute holding the id used by `aria-labelledby`. */
export const CREDIT_TITLE_ID_ATTR = "data-credit-title-id";

let counter = 0;

/** Create a collision-resistant id for the dialog title. */
export function createCreditId(): string {
  counter += 1;
  return `tigawanna-credit-title-${counter}-${Math.random().toString(36).slice(2, 8)}`;
}
