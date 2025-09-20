// Secret Manager関連の定数

// プロジェクトID
export const SECRET_MANAGER_PROJECT_ID = "your-gcp-project-id";

// シークレットIDのプレフィックス
export const SECRET_ID_PREFIXES = {
  USER: "user_",
  API_KEY: "api_key_",
  ACCESS_TOKEN: "access_token_",
  CREDENTIAL: "credential_",
} as const;
