/**
 * API命名規則の統一
 */
export const API_NAMING = {
  // ディレクトリ名（kebab-case）
  DIRECTORIES: {
    AUTH: "auth",
    SETTINGS: "settings",
    TWITTER: "twitter",
    OPENAI: "openai",
    AKUMA_AI: "akuma-ai",
    WIKIPEDIA: "wikipedia",
  },

  // ファイル名（kebab-case）
  FILES: {
    ROUTE: "route.ts",
    CONTROLLER: "controller.ts",
    CONFIG: "config.ts",
    HELPERS: "helpers.ts",
  },

  // ディレクトリ構造
  STRUCTURE: {
    UTILS: "utils",
    TYPES: "types",
    PARSER: "parser",
    SERVICE: "service",
    CONTROLLER: "controller",
  },
} as const;

/**
 * 推奨ディレクトリ構造
 */
export const RECOMMENDED_STRUCTURE = {
  // 基本構造
  BASIC: [
    "route.ts", // エントリーポイント
    "controller.ts", // コントローラー
    "config.ts", // 設定
    "helpers.ts", // ヘルパー関数
  ],

  // 拡張構造
  EXTENDED: [
    "utils/", // ユーティリティ
    "types/", // 型定義
    "parser/", // パーサー
    "service/", // サービス
  ],
} as const;
