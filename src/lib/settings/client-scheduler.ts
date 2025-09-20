import { TabContext } from "@/types/global.types";
import type { UserContextScheduleDto, ScheduleItem } from "./settings.types";
import { apiGet, apiPost, apiPut, apiDelete } from "./settings.helpers";

const SCHEDULES_ENDPOINT = "/api/scheduler";
const CONTEXT_SCHEDULE_ENDPOINT = "/api/scheduler/context";

export interface GetSchedulesResponse {
  items: ScheduleItem[];
}

/**
 * スケジュール一覧を取得
 * @param idToken 認証トークン
 * @returns スケジュール一覧
 */
export const getSchedules = async (
  idToken: string,
): Promise<GetSchedulesResponse> => {
  return apiGet<GetSchedulesResponse>(SCHEDULES_ENDPOINT, idToken, {
    cache: "no-store",
  });
};

/**
 * スケジュールを更新
 * @param idToken 認証トークン
 * @param params 更新パラメータ
 * @returns 更新結果
 */
export const updateSchedule = async (
  idToken: string,
  params: {
    kind: "once" | "recurring";
    id: string;
    isActive?: boolean;
    time?: string;
    dayOfWeek?: string;
    minute?: number;
  },
) => {
  return apiPut(SCHEDULES_ENDPOINT, idToken, params);
};

/**
 * スケジュールを削除
 * @param idToken 認証トークン
 * @param kind スケジュール種別
 * @param id スケジュールID
 * @returns 削除結果
 */
export const deleteSchedule = async (
  idToken: string,
  kind: "once" | "recurring",
  id: string,
) => {
  return apiDelete(`${SCHEDULES_ENDPOINT}?kind=${kind}&id=${id}`, idToken);
};

/**
 * コンテキストスケジュールを取得
 * @param idToken 認証トークン
 * @param context コンテキスト
 * @returns スケジュール情報
 */
export const getContextSchedule = async (
  idToken: string,
  context: TabContext,
): Promise<{ schedule: UserContextScheduleDto | null }> => {
  return apiGet<{ schedule: UserContextScheduleDto | null }>(
    `${CONTEXT_SCHEDULE_ENDPOINT}?context=${context}`,
    idToken,
  );
};

/**
 * コンテキストスケジュールを保存・更新
 * @param idToken 認証トークン
 * @param params スケジュールパラメータ
 * @returns 保存されたスケジュール
 */
export const upsertContextSchedule = async (
  idToken: string,
  params: {
    context: TabContext;
    frequency: string;
    time: string;
    dayOfWeek?: string;
  },
) => {
  return apiPost<{ schedule: UserContextScheduleDto }>(
    CONTEXT_SCHEDULE_ENDPOINT,
    idToken,
    params,
  );
};
