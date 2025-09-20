import { Typography } from "@/components/ui/typography";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import { DATE_PICKER_WIDTH } from "../xPostsData";

interface DateTimeSectionProps {
  postDate: Date | null;
  onDateChange: (date: dayjs.Dayjs | null) => void;
}

export const DateTimeSection = ({
  postDate,
  onDateChange,
}: DateTimeSectionProps) => {
  return (
    <div>
      <Typography.h2 className="mb-2">投稿日の設定</Typography.h2>
      <DatePicker
        className={DATE_PICKER_WIDTH}
        showTime
        onChange={onDateChange}
        disabledDate={(current) =>
          current && current.isBefore(dayjs().startOf("day"))
        }
        disabledTime={(current) => {
          if (!current) return {};
          const now = dayjs();
          const isToday = current.isSame(now, "day");
          if (!isToday) return {};
          const disabledHours: number[] = [];
          for (let i = 0; i < now.hour(); i++) disabledHours.push(i);
          const disabledMinutes: number[] = [];
          if (current.hour() === now.hour()) {
            for (let i = 0; i < now.minute(); i++) disabledMinutes.push(i);
          }
          return {
            disabledHours: () => disabledHours,
            disabledMinutes: () => disabledMinutes,
          };
        }}
        aria-label="投稿日時を選択"
      />
      {postDate && (
        <div className="mt-2 text-sm text-gray-600">
          選択された日時: {postDate.toLocaleString()}
        </div>
      )}
    </div>
  );
};
