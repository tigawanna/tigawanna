import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/solid/dialog";
import { For } from "solid-js";
import { Icon } from "@/components/icons";
import { Shortcut } from "@/components/ui/Shortcut";
import { useUi } from "@/state/ui-store";

const shortcuts = [
  { label: "Toggle filter sidebar", hotkey: "Mod+B" },
  { label: "Focus search", hotkey: "Mod+K" },
  { label: "New project", hotkey: "Mod+N" },
  { label: "Show keyboard shortcuts", hotkey: "Mod+/" },
] as const;

export function ShortcutsDialog() {
  const ui = useUi();
  return (
    <Dialog open={ui.state.shortcutsOpen} onOpenChange={(open) => ui.setShortcutsOpen(open)}>
      <DialogBackdrop class="shortcuts-backdrop" />
      <DialogContent class="shortcuts-dialog" data-test="shortcuts-dialog">
        <div class="flex items-start justify-between gap-4">
          <div>
            <DialogTitle class="text-sm font-semibold">Keyboard shortcuts</DialogTitle>
            <DialogDescription class="mt-1 text-xs text-muted-foreground">
              Move around Jotboard without leaving the keyboard.
            </DialogDescription>
          </div>
          <DialogClose
            class="icon-button"
            aria-label="Close keyboard shortcuts"
            data-test="close-shortcuts"
          >
            <Icon name="x" size={16} />
          </DialogClose>
        </div>
        <div class="mt-4">
          <For each={shortcuts}>
            {(shortcut) => (
              <div class="shortcuts-row">
                <span>{shortcut.label}</span>
                <Shortcut hotkey={shortcut.hotkey} />
              </div>
            )}
          </For>
        </div>
      </DialogContent>
    </Dialog>
  );
}
