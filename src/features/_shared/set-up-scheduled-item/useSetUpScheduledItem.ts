"use client";

import { useEffect, useState, useCallback } from "react";
import useAuth from "@/hooks/auth/useAuth";
import {
  getSchedules,
  updateSchedule,
  deleteSchedule,
  type ScheduleItem,
} from "@/lib/settings/client-scheduler";
import type { Item, ItemRecurring } from "./SetUpScheduledItem.constants";
import { buildDeleteParams } from "./SetUpScheduledItem.utils";

// ScheduleItemをItemに変換する関数
const convertScheduleItemToItem = (scheduleItem: ScheduleItem): Item => {
  if (scheduleItem.kind === "once") {
    return {
      kind: "once",
      id: scheduleItem.id,
      text: scheduleItem.text,
      tags: scheduleItem.tags,
      scheduledAt: scheduleItem.scheduledAt || "",
    };
  } else {
    return {
      kind: "recurring",
      id: scheduleItem.id,
      text: scheduleItem.text,
      tags: scheduleItem.tags,
      frequency: scheduleItem.frequency || "",
      time: scheduleItem.time || "",
      dayOfWeek: scheduleItem.dayOfWeek,
      minute: scheduleItem.minute,
      isActive: scheduleItem.isActive || false,
      postId: scheduleItem.postId || "",
    };
  }
};

export default function useSetUpScheduledItem() {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const res = await getSchedules(idToken);
      setItems((res.items || []).map(convertScheduleItemToItem));
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleDelete = async (item: Item) => {
    if (!user) return;
    const idToken = await user.getIdToken();
    const params = buildDeleteParams(item);
    await deleteSchedule(
      idToken,
      params.get("kind") as "once" | "recurring",
      params.get("id")!,
    );
    await refresh();
  };

  const handleToggle = async (item: ItemRecurring) => {
    if (!user) return;
    const idToken = await user.getIdToken();
    await updateSchedule(idToken, {
      kind: "recurring",
      id: item.id,
      isActive: !item.isActive,
    });
    await refresh();
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, loading, refresh, handleDelete, handleToggle };
}
