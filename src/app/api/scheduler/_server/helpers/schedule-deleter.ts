import { prisma } from "@/lib/prisma";

/**
 * 定期スケジュールを削除
 */
export const deleteRecurringSchedule = async (userId: string, id: string) => {
  // 所有者確認
  const target = await prisma.postSchedule.findFirst({
    where: { id, post: { userId } },
    select: { id: true },
  });
  if (!target) throw new Error("対象が見つかりません");

  await prisma.postSchedule.delete({ where: { id } });
  return { success: true };
};

/**
 * 単発投稿を削除
 */
export const deleteOncePost = async (userId: string, id: string) => {
  const target = await prisma.post.findFirst({ where: { id, userId } });
  if (!target) throw new Error("対象が見つかりません");

  await prisma.post.delete({ where: { id } });
  return { success: true };
};
