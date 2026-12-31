/**
 * Local type-check shim: React 19 types keep JSX under `React.JSX`, and the
 * installed `@types/react/jsx-runtime` re-exports it via a path that does not
 * resolve in this workspace. Declaring the global namespace here lets
 * `tsc --noEmit` check the React adapter without changing the published API.
 */
import type { JSX as ReactJSX } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements extends ReactJSX.IntrinsicElements {}
    interface Element extends ReactJSX.Element {}
  }
}
