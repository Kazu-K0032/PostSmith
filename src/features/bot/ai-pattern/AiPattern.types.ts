import { Frequency } from "../_shared/types/frequency.types";

export interface AiPatternConfig {
  requirementsSummary: string; // AIに伝える要件の概要
  requirementsDetail: string; // AIに伝える要件の詳細
  postSchedule: {
    type: Frequency; // 投稿頻度
    time: string; // 投稿時間
    dayOfWeek?: string; // 投稿曜日
  };
  tags: string[]; // タグ
}
