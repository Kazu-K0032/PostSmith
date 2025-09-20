// 設定可能なタブの数
export const MAX_TAB_COUNT = 3;

// デフォルトタブの名前
export const DEFAULT_TAB_NAME = "タブ 1";

// プロバイダー設定データ
export const API_KEY_DATA = {
  x: [
    {
      name: "APIキー",
      placeholder: "例: v2x1aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890",
    },
    {
      name: "APIシークレット",
      placeholder: "例: s3cr3tK3yAbCdEfGhljKIMnOpQrStUvWxYz1234567890",
    },
    {
      name: "アクセストークン",
      placeholder: "例: 1234567890-AbCdEfGhljKIMnOpQrStUvWxYz1234567890",
    },
    {
      name: "アクセストークンシークレット",
      placeholder: "例: t0k3nS3cr3tAbCdEfGhljKIMnOpQrStUvWxYz1234567890",
    },
  ],
  akumaAi: [],
  openAI: [
    {
      name: "APIキー",
      placeholder: "例: sk-1234567890abcdefghijklmnopqrstuvwxyz",
    },
  ],
} as const;
