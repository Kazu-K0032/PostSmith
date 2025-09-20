export type ItemOnce = {
  kind: "once";
  id: string;
  text: string;
  tags: string[];
  scheduledAt: string;
};

export type ItemRecurring = {
  kind: "recurring";
  id: string;
  text: string;
  tags: string[];
  frequency: string;
  time: string;
  dayOfWeek?: string;
  minute?: number;
  isActive: boolean;
  postId: string;
};

export type Item = ItemOnce | ItemRecurring;

export interface SetUpScheduledItemProps {
  context: "X_POSTS" | "BOT_SYSTEM" | "BOT_AI";
}
