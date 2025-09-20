// 状態ファイル生成リクエスト
export interface GenerateStateRequest {
  /** state.json を保存するフルパス（省略時はデフォルトパスを使用） */
  stateFilePath?: string;
}

// 状態ファイル生成レスポンス
export interface GenerateStateResponse {
  /** 保存先パス */
  savedPath: string;
}

// タグ情報取得リクエスト
export interface FetchJobInfoRequest {
  /** ジョブ詳細ページの URL */
  jobUrl: string;
  /** 認証情報ファイルへのパス（省略時はデフォルトパスを使用） */
  stateFilePath?: string;
  /** ユーザーID（Secret Managerから認証情報を取得するため） */
  userId?: string;
}

// タグ情報取得レスポンス（BaseController経由）
export interface FetchJobInfoResponse {
  /** 取得した画像 URL */
  imageUrl: string;
  /** 取得した説明文 */
  description: string | undefined;
}

// BaseController経由のレスポンス形式
export interface FetchJobInfoApiResponse {
  data: FetchJobInfoResponse;
  success: boolean;
}

// エラーレスポンス
export interface ErrorResponse {
  error: string;
}
