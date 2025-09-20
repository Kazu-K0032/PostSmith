import { CONTENT_CONFIG } from "@/constants/global";

export type SidebarKey =
  (typeof CONTENT_CONFIG)[keyof typeof CONTENT_CONFIG]["key"];
export const DEFAULT_SELECTED_KEY: SidebarKey = "home";
