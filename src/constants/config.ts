import * as constants from "./global";

// 環境設定
// const isDevelopment = process.env.NODE_ENV === "development";
// const isProduction = process.env.NODE_ENV === "production";

// 基本設定
export const config = {
  // プレースホルダー
  placeholder: constants.PLACEHOLDER_TEXTS,
  // sunoAI
  sunoAI: {
    links: constants.SUNO_AI_LINKS,
    api: constants.SUNO_API,
    errorMsg: constants.SUNO_MESSAGES.ERROR.FAILED_TO_POST_LYRICS,
  },
  // OpenAI
  openAI: {
    links: constants.OPEN_AI_LINKS,
    api: constants.OPEN_AI_API,
    errorMsg: constants.OPEN_AI_MESSAGES.ERROR,
  },
  // X
  x: {
    links: constants.X_LINKS,
  },
  // Pixiv
  pixiv: {
    links: constants.PIXIV_LINKS,
  },
  // メッセージ
  messages: {
    success: constants.SUCCESS_MESSAGES,
    error: constants.ERROR_MESSAGES,
  },

  // // 環境設定
  // env: {
  //   isDevelopment,
  //   isProduction,
  //   isTest: process.env.NODE_ENV === "test",
  // },
  // // API設定
  // api: {
  //   baseUrl:
  //     process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api",
  //   timeout: parseInt(process.env.API_TIMEOUT || "30000"),
  //   retryAttempts: parseInt(process.env.API_RETRY_ATTEMPTS || "3"),
  // },
  // // SunoAI設定
  // sunoAI: {
  //   baseUrl: process.env.NEXT_PUBLIC_SUNO_AI_URL || "https://api.suno.ai",
  //   apiKey: process.env.SUNO_AI_API_KEY || "",
  // },
  // // ファイル設定
  // file: {
  //   maxSize: parseInt(process.env.MAX_FILE_SIZE || "10485760"), // 10MB
  //   allowedTypes: ["image/jpeg", "image/png", "image/gif"],
  // },
  // // UI設定
  // ui: {
  //   animationDuration: 200,
  //   debounceDelay: 300,
  //   toastDuration: 5000,
  // },
  // // 外部リンク
  // externalLinks: {
  //   twitter: "https://twitter.com/intent/tweet",
  //   github: "https://github.com/your-repo",
  // },
} as const;

// 開発環境のみの設定
// export const devConfig = {
//   mockData: isDevelopment,
//   debugMode: isDevelopment,
//   logLevel: isDevelopment ? "debug" : "error",
// } as const;
