import { prisma } from "@/lib/prisma";

/**
 * 定期スケジュールを更新
 */
export const updateRecurringSchedule = async (
  userId: string,
  id: string,
  updates: {
    isActive?: boolean;
    time?: string;
    dayOfWeek?: string;
    minute?: number;
  },
) => {
  // 所有者チェック
  const target = await prisma.postSchedule.findFirst({
    where: { id, post: { userId } },
  });
  if (!target) throw new Error("対象が見つかりません");

  return await prisma.postSchedule.update({
    where: { id },
    data: {
      ...(typeof updates.isActive === "boolean"
        ? { isActive: updates.isActive }
        : {}),
      ...(updates.time ? { scheduleTime: updates.time } : {}),
      ...(updates.dayOfWeek ? { scheduleDay: updates.dayOfWeek } : {}),
      ...(typeof updates.minute === "number"
        ? { scheduleMinute: updates.minute }
        : {}),
    },
  });
};
