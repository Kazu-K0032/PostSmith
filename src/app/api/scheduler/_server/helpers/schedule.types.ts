export interface ScheduleItem {
  kind: "once" | "recurring";
  id: string;
  text: string;
  tags: string[];
  scheduledAt?: string;
  frequency?: string;
  time?: string;
  dayOfWeek?: string;
  minute?: number;
  isActive?: boolean;
  postId?: string;
}
