import { formatForDisplay, type HotkeyChord } from "@tanstack/hotkeys";
import { useHotkeys } from "@/lib/use-hotkeys";

/** Shows a platform-correct key hint and, when given an action, binds it. */
export function Shortcut(props: {
  hotkey: HotkeyChord;
  onActivate?: () => void;
  class?: string;
  "data-test"?: string;
}) {
  useHotkeys(() =>
    props.onActivate
      ? [{ hotkey: props.hotkey, callback: () => props.onActivate?.() }]
      : [],
  );

  return (
    <kbd
      data-slot="kbd"
      aria-hidden="true"
      class={`shortcut-kbd ${props.class ?? ""}`}
      data-test={props["data-test"]}
    >
      {formatForDisplay(props.hotkey)}
    </kbd>
  );
}
