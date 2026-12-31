import { createDroppable } from "@solid-primitives/drag-drop";
import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import { BoardCard } from "@/components/board/BoardCard";
import { columnDropData } from "@/components/board/dnd-data";
import { Icon } from "@/components/icons";
import { createCard, deleteColumn, renameColumn } from "@/lib/actions";
import type { BoardColumn as Column } from "@/lib/types";
import { useData } from "@/state/data";
import { useUi } from "@/state/ui-store";

export function BoardColumn(props: { column: Column }) {
  const ui = useUi();
  const data = useData();
  const [adding, setAdding] = createSignal(false);
  const [draft, setDraft] = createSignal("");
  const cards = createMemo(() =>
    data.cards
      .filter((card) => card.columnId === props.column.id && card.projectId === props.column.projectId)
      .sort((a, b) => a.order - b.order),
  );
  // The row key is immutable; a one-time snapshot is intentional here.
  const columnId = untrack(() => props.column.id);
  const drop = createDroppable(columnId, columnDropData);

  function submit() {
    if (!draft().trim()) return;
    createCard(props.column.projectId, props.column.id, draft());
    setDraft("");
    setAdding(false);
  }

  function remove() {
    deleteColumn(props.column.id);
    ui.notify("Column removed — its cards moved to the first column");
  }

  return (
    <section
      ref={drop.ref}
      class={`kanban-column ${drop.isOver() ? "kanban-column-over" : ""}`}
      data-test={`column-${props.column.id}`}
    >
      <div class="mb-3 flex items-center gap-2 px-1">
        <span class="h-2 w-2 rounded-full bg-primary/70" />
        <input
          class="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
          value={props.column.title}
          onBlur={(event) => renameColumn(props.column.id, event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          data-test={`column-title-${props.column.id}`}
        />
        <span class="numeric text-xs text-muted-foreground">{cards().length}</span>
        <button
          type="button"
          class="icon-button hover:text-destructive"
          onClick={remove}
          title="Remove column"
          data-test={`column-delete-${props.column.id}`}
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      <div class="min-h-[80px] space-y-2">
        <For each={cards()}>{(card) => <BoardCard card={card} />}</For>
      </div>

      <div class="mt-2">
        <Show
          when={adding()}
          fallback={
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
              onClick={() => setAdding(true)}
              data-test={`add-card-${props.column.id}`}
            >
              <Icon name="plus" size={14} /> Add a step
            </button>
          }
        >
          <div class="rounded-lg border border-border bg-card p-2">
            <input
              autofocus
              class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Formulate a step…"
              value={draft()}
              onInput={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
                if (event.key === "Escape") setAdding(false);
              }}
              data-test={`card-input-${props.column.id}`}
            />
            <div class="mt-2 flex justify-end gap-1.5">
              <button
                type="button"
                class="rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-accent"
                onClick={() => setAdding(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                class="rounded-md bg-primary px-2 py-1 text-[11px] text-primary-foreground"
                onClick={submit}
                data-test={`create-card-${props.column.id}`}
              >
                Add
              </button>
            </div>
          </div>
        </Show>
      </div>
    </section>
  );
}
