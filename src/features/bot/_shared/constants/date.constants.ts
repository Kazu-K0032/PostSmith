import type { Frequency } from "../types/frequency.types";

// 投稿頻度オプション
export const frequency_hourly: Frequency = "hourly";
export const frequency_daily: Frequency = "daily";
export const frequency_weekly: Frequency = "weekly";

export const frequencyOptions = [
  { value: frequency_hourly, label: "毎時" },
  { value: frequency_daily, label: "毎日" },
  { value: frequency_weekly, label: "毎週" },
];

// 投稿時間デフォルトオプション
export const time_default = "09:00";
