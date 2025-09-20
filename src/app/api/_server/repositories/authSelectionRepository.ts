import { prisma } from "@/lib/prisma";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";

export type AuthSelectionContext = "X_POSTS" | "BOT_SYSTEM" | "BOT_AI";
export type AuthSelectionMode = "X" | "AKUMA_AI" | "OPEN_AI";

export interface UpsertSelectionParams {
  context: AuthSelectionContext;
  mode: AuthSelectionMode;
  apiTabId: string | null;
}

export class AuthSelectionRepository {
  /**
   * 指定ユーザー・コンテキストの選択状態を取得
   */
  async getSelectionsByContext(
    firebaseUid: string,
    context: AuthSelectionContext,
  ) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    const selections = await prisma.authTabSelection.findMany({
      where: { userId, context },
      select: {
        id: true,
        mode: true,
        apiTabId: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return selections;
  }

  /**
   * 選択状態を保存（存在すれば更新、なければ作成）
   */
  async upsertSelection(firebaseUid: string, params: UpsertSelectionParams) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    // apiTabId が指定されている場合は、所有者チェック
    if (params.apiTabId) {
      const tab = await prisma.apiTab.findFirst({
        where: {
          id: params.apiTabId,
          section: { userId },
        },
        select: { id: true },
      });
      if (!tab) {
        throw new Error("このタブへのアクセス権限がありません");
      }
    }

    const selection = await prisma.authTabSelection.upsert({
      where: {
        userId_context_mode: {
          userId,
          context: params.context,
          mode: params.mode,
        },
      },
      create: {
        userId,
        context: params.context,
        mode: params.mode,
        apiTabId: params.apiTabId,
      },
      update: {
        apiTabId: params.apiTabId,
      },
      select: {
        id: true,
        context: true,
        mode: true,
        apiTabId: true,
      },
    });

    return selection;
  }
}
