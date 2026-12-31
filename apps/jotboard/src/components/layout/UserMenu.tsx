import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/solid/popover";
import { Show } from "solid-js";
import { useSidebar } from "@/components/ui/sidebar";

/** Placeholder account surface; the popover is where user details will live. */
export function UserMenu() {
  const sidebar = useSidebar();
  return (
    <Popover>
      <PopoverTrigger class="user-trigger" aria-label="User menu" data-test="user-menu">
        <span class="user-avatar" aria-hidden="true">U</span>
        <Show when={sidebar.open()}>
          <span class="user-meta">
            <span class="user-name">Local user</span>
            <span class="user-sub">Not signed in</span>
          </span>
        </Show>
      </PopoverTrigger>
      <PopoverContent class="user-popover" side="right" align="end" sideOffset={8}>
        <PopoverTitle class="text-sm font-semibold">Local user</PopoverTitle>
        <p class="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Account details will live here. Projects stay on this device for now.
        </p>
        <div class="mt-3 space-y-1.5 border-t border-border pt-3 text-[11px] text-muted-foreground">
          <p>Profile · coming soon</p>
          <p>Sync settings · coming soon</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
