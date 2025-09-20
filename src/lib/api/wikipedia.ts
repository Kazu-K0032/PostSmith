import {
  WikipediaRequest,
  WikipediaResponse,
  WikipediaApiResponse,
} from "@/app/api/wikipedia/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const ENDPOINT = "/api/wikipedia";

/**
 * 作品情報を取得する
 * @param title 作品名
 * @returns Wikipedia情報
 */
export async function fetchWikipediaInfo(
  title: string,
): Promise<WikipediaResponse> {
  const requestBody: WikipediaRequest = { title: title.trim() };

  const response = await fetch(`${API_BASE_URL}${ENDPOINT}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    throw new Error(
      errorData.error || `HTTP error! status: ${response.status}`,
    );
  }

  const data: WikipediaApiResponse | WikipediaResponse = await response.json();

  // BaseController経由のレスポンス形式に対応
  return (data as WikipediaApiResponse).data || (data as WikipediaResponse);
}

/**
 * 作品情報を取得する（エラーハンドリング付き）
 * @param title 作品名
 * @returns 成功時はデータ、失敗時はnull
 */
export async function fetchWikipediaInfoSafe(
  title: string,
): Promise<WikipediaResponse | null> {
  try {
    return await fetchWikipediaInfo(title);
  } catch (error) {
    console.error("Wikipedia API Error:", error);
    return null;
  }
}
