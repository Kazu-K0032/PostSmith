import type { LocalTabColorId } from "../utils/provider.utils";
import type { ColorOption, TabColorConfig } from "../types/common.types";

// タブ色分けの定数（型安全）
export const TAB_COLORS: Record<LocalTabColorId, TabColorConfig> = {
  x: {
    active: "bg-blue-100 text-blue-800 border-blue-500",
    inactive: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  },
  akumaAi: {
    active: "bg-green-100 text-green-800 border-green-500",
    inactive: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  },
  openAI: {
    active: "bg-purple-100 text-purple-800 border-purple-500",
    inactive: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  },
} as const;

// 色選択オプション
export const TAB_COLOR_OPTIONS: ColorOption[] = [
  { label: "ブルー", value: "#3B82F6", className: "bg-blue-500" },
  { label: "グリーン", value: "#10B981", className: "bg-green-500" },
  { label: "パープル", value: "#8B5CF6", className: "bg-purple-500" },
  { label: "ピンク", value: "#EC4899", className: "bg-pink-500" },
  { label: "オレンジ", value: "#F59E0B", className: "bg-orange-500" },
  { label: "レッド", value: "#EF4444", className: "bg-red-500" },
  { label: "イエロー", value: "#EAB308", className: "bg-yellow-500" },
  { label: "グレー", value: "#6B7280", className: "bg-gray-500" },
] as const;

// デフォルト色
export const DEFAULT_TAB_COLOR = "#3B82F6"; // 青
