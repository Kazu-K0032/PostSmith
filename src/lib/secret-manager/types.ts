/**
 * Secret Manager関連の型定義
 */

/**
 * Secret Manager APIのレスポンス型
 */
export interface SecretManagerResponse {
  success: boolean;
  data: string | Record<string, unknown>;
  exists: boolean;
}

/**
 * Secret Manager APIの詳細レスポンス型（二重構造対応）
 */
export interface SecretManagerDetailedResponse {
  success: boolean;
  data: {
    data: string | Record<string, unknown>;
    success: boolean;
    exists: boolean;
  };
}

/**
 * Secret Manager APIの実際のレスポンス型（デバッグログから推測）
 */
export interface SecretManagerActualResponse {
  success: boolean;
  data: {
    data: Record<string, unknown>;
    success: boolean;
  };
}

/**
 * Secret Manager APIの一括取得レスポンス型
 */
export interface SecretManagerBatchResponse {
  success: boolean;
  results: Record<
    string,
    {
      data: string | Record<string, unknown>;
      exists: boolean;
    }
  >;
}

/**
 * Secret Manager APIの保存リクエスト型
 */
export interface SecretManagerSaveRequest {
  secretKey: string;
  secretValue: string;
}

/**
 * Secret Manager APIの一括取得リクエスト型
 */
export interface SecretManagerBatchRequest {
  secretKeys: string[];
}

/**
 * シークレット値の解析結果型
 */
export interface SecretValueParseResult {
  data: string | Record<string, unknown>;
  exists: boolean;
}
