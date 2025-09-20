import { CredentialField, CredentialFile } from "@/types/settings.types";
import { TabContext } from "@/types/global.types";

export interface PostSettingsData {
  provider: string;
  tabLabel: string;
  credentialFields: CredentialField[];
  credentialFiles: CredentialFile[];
}

export interface SelectionDto {
  mode: "X" | "AKUMA_AI" | "OPEN_AI";
  apiTabId: string | null;
}

export interface GetSelectionsResponse {
  selections: {
    id: string;
    mode: SelectionDto["mode"];
    apiTabId: string | null;
  }[];
}

export interface CreateTabData {
  provider: string;
  label: string;
  color?: string;
}

export interface UpdateTabData {
  tabId: string;
  label?: string;
  color?: string;
}

export interface TabData {
  id: string;
  provider: string;
  label: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
  isActive?: boolean;
  credentialFields?: Array<{
    fieldKey: string;
    value?: string;
    isSecret: boolean;
  }>;
}

export interface UserContextScheduleDto {
  id: string;
  context: TabContext;
  frequency: string;
  scheduleTime: string;
  scheduleDay: string | null;
  scheduleMinute: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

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
