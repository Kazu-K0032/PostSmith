"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Frequency } from "../types/frequency.types";
import { maxContentWidth } from "../constants/style.constants";
import {
  frequencyOptions,
  frequency_hourly,
  frequency_daily,
  frequency_weekly,
  time_default,
} from "../constants/date.constants";
import { day_of_week_options } from "./PostDateTime.constants";

interface PostDateTimeProps {
  patternConfig: {
    // パターン設定
    postSchedule: {
      // 投稿スケジュール
      type: Frequency; // 投稿頻度
      time: string; // 投稿時刻
      dayOfWeek?: string; // 曜日
    };
  };
  onScheduleChange: (type: Frequency, time: string, dayOfWeek?: string) => void; // 投稿スケジュール変更
  onSave: () => void; // 保存
}

export default function PostDateTime({
  patternConfig,
  onScheduleChange,
  onSave,
}: PostDateTimeProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>投稿日時</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>投稿頻度</Label>

            {/* 投稿頻度選択 */}
            <select
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={maxContentWidth}
              value={patternConfig.postSchedule?.type || frequency_daily}
              onChange={(e) =>
                onScheduleChange(
                  e.target.value as Frequency,
                  patternConfig.postSchedule.time,
                  patternConfig.postSchedule.dayOfWeek,
                )
              }
            >
              {frequencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* 投稿時刻選択 */}
          <div className="space-y-2">
            <Label>
              {patternConfig.postSchedule?.type === frequency_hourly
                ? "投稿分"
                : "投稿時刻"}
            </Label>
            {patternConfig.postSchedule?.type === frequency_hourly ? (
              <select
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={maxContentWidth}
                value={patternConfig.postSchedule?.time?.split(":")[1] || "0"}
                onChange={(e) =>
                  onScheduleChange(
                    patternConfig.postSchedule.type,
                    `00:${e.target.value.padStart(2, "0")}`,
                    patternConfig.postSchedule.dayOfWeek,
                  )
                }
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={i.toString()}>
                    {i}分
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="time"
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={maxContentWidth}
                value={patternConfig.postSchedule?.time || time_default}
                onChange={(e) =>
                  onScheduleChange(
                    patternConfig.postSchedule.type,
                    e.target.value,
                    patternConfig.postSchedule.dayOfWeek,
                  )
                }
              />
            )}
          </div>

          {/* 曜日選択 */}
          {patternConfig.postSchedule?.type === frequency_weekly && (
            <div className="space-y-2">
              <Label>曜日</Label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={maxContentWidth}
                value={patternConfig.postSchedule?.dayOfWeek || "monday"}
                onChange={(e) =>
                  onScheduleChange(
                    patternConfig.postSchedule.type,
                    patternConfig.postSchedule.time,
                    e.target.value,
                  )
                }
              >
                {day_of_week_options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 保存ボタン */}
          <Button
            onClick={onSave}
            className="w-full hover:cursor-pointer"
            style={maxContentWidth}
          >
            保存
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
