// アプリ名
export const APP_NAME = "PostSmith";

/**
 * メタ情報 ===============
 */
export const APP_CONFIG = {
  NAME: APP_NAME,
  DESCRIPTION: "動画制作効率化ツール",
} as const;

/**
 * コンテンツの定数 ===============
 */
export type ContentKey =
  (typeof CONTENT_CONFIG)[keyof typeof CONTENT_CONFIG]["key"];
export type ContentPath =
  (typeof CONTENT_CONFIG)[keyof typeof CONTENT_CONFIG]["path"];
export const CONTENT_CONFIG = {
  HOME: {
    key: "home",
    name: "ホーム",
    path: "/",
  },
  XPOST: {
    key: "xpost",
    name: "Xポスト",
    path: "/xpost",
  },
  YMM: {
    key: "ymm",
    name: "YMM",
    path: "/ymm",
  },
  SUNO_AI: {
    key: "suno-ai",
    name: "SunoAI",
    path: "/suno-ai",
  },
  TRENDS: {
    key: "trends",
    name: "トレンド",
    path: "/trends",
  },
  SETTINGS: {
    key: "settings",
    name: "設定",
    path: "/settings",
  },
  LOGIN: {
    key: "login",
    name: "ログイン",
    path: "/login",
  },
  LOGOUT: {
    key: "logout",
    name: "ログアウト",
    path: null,
  },
  CHANGE_PASSWORD: {
    key: "change-password",
    name: "パスワード変更",
    path: null,
  },
  DELETE_ACCOUNT: {
    key: "delete-account",
    name: "アカウント削除",
    path: null,
  },
} as const;
// デフォルトページ(ログイン後の遷移ページ)
export const DEFAULT_PAGE_CONFIG = CONTENT_CONFIG.SETTINGS;

/**
 * UIの定数 ===============
 */
export const UI_CONSTANTS = {
  SIDEBAR_WIDTH: 220,
  LOADING_Z_INDEX: 9999,
} as const;

/**
 * ストレージの定数 ===============
 */
export const STORAGE_CONSTANTS = {
  SIDEBAR_SELECTED_KEY: "sidebar-selected-key",
} as const;

/**
 * プレースホルダーテキスト ===============
 */
export const PLACEHOLDER_TEXTS = {
  LYRICS_INPUT: "歌詞を入力してください...",
  SCENE_INPUT: "情景を入力してください...",
  LYRICS_OUTPUT: "生成された歌詞がここに表示されます...",
  SUNO_LINK: "SunoAIのリンクを入力してください...",
  IMAGE_UPLOAD: "画像をドラッグ&ドロップまたはクリックしてアップロード",
} as const;

/**
 * 歌詞構造の定数 ===============
 */
export const LYRICS_STRUCTURE = {
  VERSE1: "[Verse1]",
  VERSE2: "[Verse2]",
  CHORUS: "[Chorus]",
  BRIDGE: "[Bridge]",
  OUTRO: "[Outro]",
} as const;

/**
 * OpenAI 関連 ===============
 */
export const OPEN_AI_LINKS = {
  OPEN_AI_PLATFORM: "https://platform.openai.com/api-keys",
} as const;

export const OPEN_AI_API = {
  POST_OPEN_AI: "/api/openAi",
} as const;

export const OPEN_AI_MESSAGES = {
  ERROR: {
    FAILED_TO_POST_OPEN_AI: "OpenAIの送信処理に失敗しました",
  },
} as const;

/**
 * SunoAI 関連 ===============
 */
// リンク
export const SUNO_AI_LINKS = {
  SONG: "https://suno.com/me",
} as const;

// エンドポイント
export const SUNO_API = {
  POST_LYRICS: "/api/sunoAi",
} as const;

export const SUNO_MESSAGES = {
  ERROR: {
    FAILED_TO_POST_LYRICS: "歌詞の送信に失敗しました",
  },
} as const;

/**
 * X 関連 ===============
 */
// X
export const X_LINKS = {
  TWEET: "https://x.com/intent/post",
  DEVELOPER_PORTAL: "https://developer.x.com/en/portal/projects-and-apps",
} as const;

/**
 * Pixiv 関連 ===============
 */
export const PIXIV_LINKS = {
  PIXIV_API_DOCUMENTATION:
    "https://www.notion.so/Pixiv-API-21ce3520111080e0b0f3f5568f1a33a0?source=copy_link#21ce3520111080548d59c4b546c6ad24",
} as const;
/**
 * メッセージ定数 ===============
 */
// 成功メッセージ
export const SUCCESS_MESSAGES = {
  LYRICS_SENT: "歌詞が正常に送信されました",
  PROCESSING_COMPLETE: "処理が完了しました",
  FILE_UPLOADED: "ファイルがアップロードされました",
} as const;

// エラーメッセージ
export const ERROR_MESSAGES = {
  PROCESSING_FAILED: "処理に失敗しました",
} as const;
