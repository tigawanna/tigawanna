import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/solid/popover";
import { For, Show } from "solid-js";
import { Icon } from "@/components/icons";
import { setProjectColor } from "@/lib/actions";
import { PROJECT_COLORS, PROJECT_COLOR_LABELS, type ProjectColor } from "@/lib/types";

export function ColorPicker(props: { projectId: string; color: ProjectColor }) {
  return (
    <Popover>
      <PopoverTrigger
        class="color-trigger"
        data-tone={props.color}
        aria-label={`Color: ${PROJECT_COLOR_LABELS[props.color]}. Change color`}
        data-test="color-picker-trigger"
      >
        <span class="color-swatch" aria-hidden="true" />
        <span class="hidden text-xs font-medium sm:inline" data-test="current-color-name" aria-hidden="true">
          {PROJECT_COLOR_LABELS[props.color]}
        </span>
        <Icon name="chevron-down" size={14} class="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent class="color-popover" side="bottom" align="end" sideOffset={6}>
        <PopoverTitle class="color-popover-title">Color</PopoverTitle>
        <div class="grid grid-cols-2 gap-1" role="group" aria-label="Project color">
          <For each={PROJECT_COLORS}>
            {(color) => (
              <button
                type="button"
                class={`color-option ${color === props.color ? "color-option-active" : ""}`}
                data-tone={color}
                aria-pressed={color === props.color ? "true" : "false"}
                onClick={() => setProjectColor(props.projectId, color)}
                data-test={`color-${color}`}
              >
                <span class="color-option-dot" aria-hidden="true" />
                <span class="flex-1 text-left">{PROJECT_COLOR_LABELS[color]}</span>
                <Show when={color === props.color}>
                  <span class="color-option-check">
                    <Icon name="check" size={14} />
                  </span>
                </Show>
              </button>
            )}
          </For>
        </div>
      </PopoverContent>
    </Popover>
  );
}
