import { NextRequest } from "next/server";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import { BaseController } from "../../../_server/utils/controller-base";
import { AuthResult } from "../../../_server/utils/apiUtils";
import {
  getOncePosts,
  getRecurringPosts,
  formatScheduleItems,
  updateRecurringSchedule,
  deleteRecurringSchedule,
  deleteOncePost,
} from "../helpers";

/**
 * スケジュール管理コントローラー
 */
export class SchedulesController extends BaseController {
  /**
   * スケジュール一覧取得（単発: Post.scheduledAt、定期: PostSchedule）
   */
  static async get(request: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      request,
      async (auth: AuthResult) => {
        const userId = await getUserIdFromFirebaseUid(auth.uid);

        const [oncePosts, recurring] = await Promise.all([
          getOncePosts(userId),
          getRecurringPosts(userId),
        ]);

        const items = formatScheduleItems(oncePosts, recurring);
        return { items };
      },
    );
  }

  /**
   * スケジュール更新（pause/resume や時間変更を最小実装）
   */
  static async put(request: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      request,
      async (auth: AuthResult) => {
        const userId = await getUserIdFromFirebaseUid(auth.uid);
        const body = await request.json();
        const { kind, id, isActive, time, dayOfWeek, minute } = body ?? {};

        if (kind === "recurring") {
          const updated = await updateRecurringSchedule(userId, id, {
            isActive,
            time,
            dayOfWeek,
            minute,
          });
          return { item: updated };
        }

        // once の更新（scheduledAt変更など）は省略
        throw new Error("未対応の更新です");
      },
    );
  }

  /**
   * スケジュール削除
   */
  static async del(request: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      request,
      async (auth: AuthResult) => {
        const userId = await getUserIdFromFirebaseUid(auth.uid);
        const { searchParams } = new URL(request.url);
        const kind = searchParams.get("kind");
        const id = searchParams.get("id");

        if (!kind || !id) throw new Error("kind と id は必須です");

        if (kind === "recurring") {
          return await deleteRecurringSchedule(userId, id);
        }

        if (kind === "once") {
          return await deleteOncePost(userId, id);
        }

        throw new Error("不正なkindです");
      },
    );
  }
}
