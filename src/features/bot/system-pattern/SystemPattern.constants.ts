// デフォルトパターンタイプ
export const defaultOrderType = "並び替え";

// 利用可能なパターンタイプ
export const availablePatternTypes = [
  { value: defaultOrderType, label: "並び替え" },
  { value: "カスタム", label: "カスタム" },
] as const;
