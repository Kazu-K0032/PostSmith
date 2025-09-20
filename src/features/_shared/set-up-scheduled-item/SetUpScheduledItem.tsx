"use client";

import type {
  SetUpScheduledItemProps,
  ItemRecurring,
} from "./SetUpScheduledItem.constants";
import useSetUpScheduledItem from "./useSetUpScheduledItem";

export default function SetUpScheduledItem({
  context,
}: SetUpScheduledItemProps) {
  const { items, loading, refresh, handleDelete, handleToggle } =
    useSetUpScheduledItem();

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-500">スケジュール一覧（{context}）</div>
      {loading ? (
        <div className="text-sm text-gray-400">読み込み中...</div>
      ) : items.length === 0 ? (
        <div className="text-sm text-gray-400">スケジュールはありません</div>
      ) : (
        <ul className="space-y-3">
          {items.map((it) => (
            <li
              key={`${it.kind}-${it.id}`}
              className="border rounded p-3 flex items-start justify-between gap-4"
            >
              <div className="flex-1">
                <div className="text-xs text-gray-500">
                  {it.kind === "once" ? "単発" : "定期"}
                </div>
                <div className="text-sm font-medium break-words">{it.text}</div>
                <div className="text-xs text-gray-500 mt-1">
                  #{(it.tags || []).join(" #")}
                </div>
                {it.kind === "once" ? (
                  <div className="text-xs mt-1">
                    実行予定: {new Date(it.scheduledAt).toLocaleString()}
                  </div>
                ) : (
                  <div className="text-xs mt-1">
                    {`${it.frequency} ${it.time}${it.dayOfWeek ? ` (${it.dayOfWeek})` : ""}`}{" "}
                    {it.isActive ? "[有効]" : "[停止]"}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                {it.kind === "recurring" && (
                  <button
                    className="px-2 py-1 text-xs border rounded"
                    onClick={() => handleToggle(it as ItemRecurring)}
                  >
                    {(it as ItemRecurring).isActive ? "停止" : "再開"}
                  </button>
                )}
                <button
                  className="px-2 py-1 text-xs border rounded"
                  onClick={() => handleDelete(it)}
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="text-right">
        <button className="px-2 py-1 text-xs border rounded" onClick={refresh}>
          更新
        </button>
      </div>
    </div>
  );
}
