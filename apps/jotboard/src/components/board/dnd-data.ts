export type CardDragData = { kind: "card" };
export type ColumnDropData = { kind: "column" };

export const cardDragData: CardDragData = { kind: "card" };
export const columnDropData: ColumnDropData = { kind: "column" };

export function isCardData(value: unknown): value is CardDragData {
  return typeof value === "object" && value !== null && "kind" in value && value.kind === "card";
}

export function isColumnData(value: unknown): value is ColumnDropData {
  return typeof value === "object" && value !== null && "kind" in value && value.kind === "column";
}
