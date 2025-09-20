import type { Frequency } from "../_shared/types/frequency.types";

// パターンタイプ
export type PatternType = "並び替え" | "カスタム";

// パターン設定
export interface PatternConfig {
  type: PatternType; // 選択されたパターンタイプ
  words?: string[]; // 並び替えパターンのワード
  date?: string; // 日付パターンの日付
  customRule?: string; // カスタムパターンのルール
  postSchedule: {
    type: Frequency; // 投稿頻度
    time: string; // 投稿時刻
    dayOfWeek?: string; // 曜日
  };
}
