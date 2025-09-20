import type { ScheduleItem } from "./schedule.types";

/**
 * スケジュールアイテムを整形
 */
export const formatScheduleItems = (
  oncePosts: Awaited<
    ReturnType<typeof import("./schedule-reader").getOncePosts>
  >,
  recurring: Awaited<
    ReturnType<typeof import("./schedule-reader").getRecurringPosts>
  >,
): ScheduleItem[] => {
  return [
    ...oncePosts.map((p) => ({
      kind: "once" as const,
      id: p.id,
      text: p.content,
      tags: p.tags?.map((t) => t.tagName) ?? [],
      scheduledAt: p.scheduledAt?.toISOString(),
    })),
    ...recurring.map((r) => ({
      kind: "recurring" as const,
      id: r.id,
      text: r.post.content,
      tags: r.post.tags?.map((t) => t.tagName) ?? [],
      frequency: r.frequency,
      time: r.scheduleTime,
      dayOfWeek: r.scheduleDay ?? undefined,
      minute: r.scheduleMinute ?? undefined,
      isActive: r.isActive,
      postId: r.post.id,
    })),
  ];
};
