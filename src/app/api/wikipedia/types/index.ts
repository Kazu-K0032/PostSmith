// 作品情報を取得するためのAPIのレスポンス
export interface WikipediaResponse {
  title: string | null;
  author: string | null;
  publisher: string | null;
  url: string;
}

// BaseController経由のレスポンス形式
export interface WikipediaApiResponse {
  data: WikipediaResponse;
  success: boolean;
}

// 作品情報を取得するためのAPIのリクエスト
export interface WikipediaRequest {
  title: string;
}

// スクレイピングされたデータ
export interface ScrapedData {
  title: string | null;
  author: string | null;
  publisher: string | null;
}

// Wikipediaデータ
export interface WikipediaData {
  title: string | null;
  author: string | null;
  publisher: string | null;
  url: string | null;
}

// エラーレスポンス
export interface ErrorResponse {
  error: string;
}
