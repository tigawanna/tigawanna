import {
  createHotkeyBindings,
  prepareHotkeyDefinitions,
  type AdapterHotkeyDefinition,
} from "@tanstack/hotkeys/adapter";
import { createEffect, onCleanup } from "solid-js";

export type HotkeyDef = AdapterHotkeyDefinition<null>;

/**
 * Solid 2 behavior for TanStack Hotkeys: the core bindings stay alive for the
 * life of the component and are reconciled whenever the definitions change.
 */
export function useHotkeys(definitions: () => readonly HotkeyDef[]) {
  const bindings = createHotkeyBindings();
  onCleanup(() => bindings.destroy());
  createEffect(
    () => definitions(),
    (defs) => bindings.update(prepareHotkeyDefinitions(defs)),
  );
}
