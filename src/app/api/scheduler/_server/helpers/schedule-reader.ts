import { prisma } from "@/lib/prisma";

/**
 * 単発投稿のスケジュールを取得
 */
export const getOncePosts = async (userId: string) => {
  const now = new Date();
  return await prisma.post.findMany({
    where: { userId, scheduledAt: { gt: now } },
    select: {
      id: true,
      content: true,
      scheduledAt: true,
      tags: true,
    },
    orderBy: { scheduledAt: "asc" },
  });
};

/**
 * 定期投稿のスケジュールを取得
 */
export const getRecurringPosts = async (userId: string) => {
  return await prisma.postSchedule.findMany({
    where: { post: { userId } },
    select: {
      id: true,
      frequency: true,
      scheduleTime: true,
      scheduleDay: true,
      scheduleMinute: true,
      isActive: true,
      post: {
        select: {
          id: true,
          content: true,
          tags: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};
