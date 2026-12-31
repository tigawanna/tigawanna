import { createSortable } from "@solid-primitives/drag-drop";
import { createSignal, Show, untrack } from "solid-js";
import { Icon } from "@/components/icons";
import { cardDragData } from "@/components/board/dnd-data";
import { deleteCard, updateCard } from "@/lib/actions";
import type { Card } from "@/lib/types";

export function BoardCard(props: { card: Card }) {
  const [editing, setEditing] = createSignal(false);
  const [title, setTitle] = createSignal(() => props.card.title);
  const [notes, setNotes] = createSignal(() => props.card.notes);
  // The row key is immutable; a one-time snapshot is intentional here.
  const cardId = untrack(() => props.card.id);
  const sortable = createSortable(cardId, cardDragData);

  const dragStyle = () => {
    const transform = sortable.transform();
    if (!transform) return "";
    return `transform: translate3d(${transform.x}px, ${transform.y}px, 0); z-index: 40; opacity: 0.92;`;
  };

  function save() {
    updateCard(props.card.id, { title: title().trim() || "Untitled step", notes: notes() });
    setEditing(false);
  }

  return (
    <div
      ref={sortable.ref}
      class={`kanban-card ${sortable.isActiveDropzone() ? "kanban-card-over" : ""} ${
        sortable.isDragging() ? "cursor-grabbing shadow-lg" : ""
      }`}
      style={dragStyle()}
      data-test={`card-${props.card.id}`}
    >
      <div class="flex items-start gap-2">
        <span class="mt-0.5 text-muted-foreground/60">
          <Icon name="grip" size={15} />
        </span>
        <div class="min-w-0 flex-1">
          <Show
            when={editing()}
            fallback={
              <button
                type="button"
                class="w-full text-left text-sm font-medium leading-snug hover:text-primary"
                onClick={() => {
                  setTitle(props.card.title);
                  setNotes(props.card.notes);
                  setEditing(true);
                }}
                data-test={`card-edit-${props.card.id}`}
              >
                {props.card.title}
              </button>
            }
          >
            <input
              autofocus
              class="w-full bg-transparent text-sm font-medium outline-none"
              value={title()}
              onInput={(event) => setTitle(event.currentTarget.value)}
              onPointerDown={(event) => event.stopPropagation()}
              data-test={`card-title-input-${props.card.id}`}
            />
          </Show>

          <Show when={!editing() && props.card.notes}>
            <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-line">
              {props.card.notes}
            </p>
          </Show>

          <Show when={editing()}>
            <textarea
              class="mt-2 min-h-[72px] w-full resize-y rounded-md border border-border bg-background p-2 text-xs outline-none"
              placeholder="What needs to happen?"
              value={notes()}
              onInput={(event) => setNotes(event.currentTarget.value)}
              onPointerDown={(event) => event.stopPropagation()}
              data-test={`card-notes-input-${props.card.id}`}
            />
          </Show>

          <Show when={props.card.labels.length > 0 && !editing()}>
            <div class="mt-2 flex flex-wrap gap-1">
              {props.card.labels.map((label) => (
                <span class="rounded bg-accent px-1.5 py-0.5 text-[10px] text-accent-foreground">#{label}</span>
              ))}
            </div>
          </Show>
        </div>
      </div>

      <Show when={editing()}>
        <div class="mt-2 flex justify-end gap-1.5">
          <button
            type="button"
            class="icon-button hover:text-destructive"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => deleteCard(props.card.id)}
            title="Delete step"
            data-test={`card-delete-${props.card.id}`}
          >
            <Icon name="trash" size={14} />
          </button>
          <button
            type="button"
            class="rounded-md border border-border px-2 py-1 text-[11px] hover:bg-accent"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            class="rounded-md bg-primary px-2 py-1 text-[11px] text-primary-foreground hover:opacity-90"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={save}
            data-test={`card-save-${props.card.id}`}
          >
            Save
          </button>
        </div>
      </Show>
    </div>
  );
}
