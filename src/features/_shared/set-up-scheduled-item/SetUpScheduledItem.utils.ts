import type { Item } from "./SetUpScheduledItem.constants";

export const buildDeleteParams = (item: Item) =>
  new URLSearchParams({ kind: item.kind, id: item.id });
