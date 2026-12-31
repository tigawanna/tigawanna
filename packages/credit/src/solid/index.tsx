import { createUniqueId, onMount, type Component } from "solid-js";
import { defineCreditElement } from "@tigawanna/credit/element";
import { renderCreditHTML, resolveProps, type CreditProps } from "@tigawanna/credit/html";

declare module "solid-js" {
  namespace JSX {
    interface IntrinsicElements {
      "tigawanna-credit": {
        position?: string;
        label?: string;
        "default-open"?: string;
        surface?: string;
        "data-credit-title-id"?: string;
        "data-tigawanna-credit"?: string;
        innerHTML?: string;
      };
    }
  }
}

/**
 * Solid adapter. The custom element owns behavior; SSR markup comes from the
 * shared string template so there is no flash of empty content.
 */
export const TigawannaCredit: Component<CreditProps> = (props) => {
  const titleId = createUniqueId();
  onMount(() => defineCreditElement());

  return (
    <tigawanna-credit
      position={props.position}
      label={props.label}
      default-open={props.defaultOpen ? "" : undefined}
      surface={props.surface}
      data-tigawanna-credit=""
      data-credit-title-id={titleId}
      innerHTML={renderCreditHTML({ ...resolveProps(props), titleId })}
    />
  );
};

export type { CreditPosition, CreditProps, CreditSurface } from "@tigawanna/credit/html";
