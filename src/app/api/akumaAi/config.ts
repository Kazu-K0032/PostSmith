import path from "path";

/**
 * AkumaAI API の設定
 */
export const AKUMA_CONFIG = {
  // state.jsonファイルのパス
  STATE_FILE_PATH: path.join(process.cwd(), "state.json"),

  // タイムアウト設定（ミリ秒）
  TIMEOUT: {
    PAGE_LOAD: 30000,
    LOGIN_WAIT: 60000,
  },

  // セレクター設定
  SELECTORS: {
    LOGIN_BUTTON: 'button:has-text("Continue with Google")',
  },
} as const;
