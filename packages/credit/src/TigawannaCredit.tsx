"use client";

import { useEffect, useId, useRef, type ReactElement } from "react";
import { CREDIT_ROOT_ATTR, CREDIT_TITLE_ID_ATTR } from "./core/constants";
import { creditClass, renderCreditHTML, resolveProps } from "./core/template";
import { upgradeCredit } from "./core/upgrade";
import type { CreditProps } from "./core/types";

export type { CreditPosition, CreditSurface } from "./core/types";
export type TigawannaCreditProps = CreditProps;

/**
 * React adapter. Markup is rendered by the shared string template (so it is
 * present in SSR output) and behavior is attached by the shared controller.
 */
export function TigawannaCredit({
  position,
  label,
  defaultOpen,
  surface,
}: TigawannaCreditProps): ReactElement {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const props = resolveProps({ position, label, defaultOpen, surface });
  const html = renderCreditHTML({ ...props, titleId });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const controller = upgradeCredit(root, {
      getProps: () => props,
      titleId,
    });
    return () => {
      controller.destroy();
    };
    // Props are captured by the getter; only rebind when the rendered markup changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titleId, html]);

  return (
    <div
      ref={rootRef}
      {...{ [CREDIT_ROOT_ATTR]: "", "data-test": "tigawanna-credit", [CREDIT_TITLE_ID_ATTR]: titleId }}
      {...(props.defaultOpen ? { "data-credit-open": "" } : {})}
      className={creditClass.root}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
