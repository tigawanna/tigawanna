import { closestCenter, createDragContext } from "@solid-primitives/drag-drop";
import { createMemo, createSignal, For, Show } from "solid-js";
import { BoardColumn } from "@/components/board/BoardColumn";
import { isCardData } from "@/components/board/dnd-data";
import { Icon } from "@/components/icons";
import { createColumn, moveCard } from "@/lib/actions";
import { useData } from "@/state/data";

export function BoardView(props: { projectId: string }) {
  const data = useData();
  const [newColumn, setNewColumn] = createSignal("");

  const columns = createMemo(() =>
    data.columns
      .filter((column) => column.projectId === props.projectId)
      .sort((a, b) => a.order - b.order),
  );

  const drag = createDragContext({
    collisionDetection: closestCenter,
    autoScroll: true,
    onDragEnd: (item, over) => {
      if (!isCardData(item.data) || !over) return;
      const dragged = data.cards.find((card) => card.id === item.id);
      if (!dragged) return;

      // Look the target up at drop time so a card that already moved still
      // reports its current column and index.
      const targetCard = data.cards.find((card) => card.id === over.id);
      if (targetCard) {
        moveCard(dragged.id, targetCard.columnId, targetCard.order);
        return;
      }

      const targetColumnId = String(over.id);
      const count = data.cards.filter(
        (card) => card.columnId === targetColumnId && card.id !== dragged.id,
      ).length;
      moveCard(dragged.id, targetColumnId, count);
    },
  });

  function addColumn() {
    if (!newColumn().trim()) return;
    createColumn(props.projectId, newColumn());
    setNewColumn("");
  }

  return (
    <drag.Provider>
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p class="text-xs text-muted-foreground">
          Drag steps between columns. Keyboard: focus a card, Space to pick up, arrows to move, Space to drop.
        </p>
      </div>

      <div class="board-scroll">
        <div class="flex min-h-[420px] items-start gap-4 pb-4">
          <For each={columns()}>{(column) => <BoardColumn column={column} />}</For>

          <div class="w-56 shrink-0 rounded-xl border border-dashed border-border p-3">
            <input
              class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder="New column…"
              value={newColumn()}
              onInput={(event) => setNewColumn(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") addColumn();
              }}
              data-test="new-column-input"
            />
            <button
              type="button"
              class="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={addColumn}
              data-test="create-column"
            >
              <Icon name="plus" size={14} /> Add column
            </button>
          </div>
        </div>
      </div>

      <Show when={columns().length === 0}>
        <p class="py-16 text-center text-sm text-muted-foreground">No columns yet — add one to start a board.</p>
      </Show>
    </drag.Provider>
  );
}
