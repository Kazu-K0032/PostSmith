import { FetchJobInfoApiResponse } from "@/app/api/akumaAi/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const ENDPOINT = "/api/akumaAi";

/**
 * state.json ファイルをアップロード
 * @param file state.json ファイル
 */
const uploadStateFile = async (file: File): Promise<void> => {
  const formData = new FormData();
  formData.append("stateFile", file);

  const response = await fetch(`${API_BASE_URL}${ENDPOINT}/upload-state`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("ファイルのアップロードに失敗しました");
  }
};

/**
 * タグ情報を取得
 * @param jobUrl AkumaAIリンク
 * @param userId ユーザーID（オプション）
 * @returns タグ情報
 */
const fetchJobInfo = async (
  jobUrl: string,
  userId?: string,
): Promise<FetchJobInfoApiResponse> => {
  const requestBody = {
    jobUrl: jobUrl.trim(),
    ...(userId && { userId }),
  };

  const response = await fetch(`${API_BASE_URL}${ENDPOINT}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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

  return response.json();
};

/**
 * タグ情報を取得する（エラーハンドリング付き）
 * @param jobUrl AkumaAIリンク
 * @param userId ユーザーID（オプション）
 * @returns 成功時はデータ、失敗時はnull
 */
const fetchJobInfoSafe = async (
  jobUrl: string,
  userId?: string,
): Promise<FetchJobInfoApiResponse | null> => {
  try {
    return await fetchJobInfo(jobUrl, userId);
  } catch (error) {
    console.error("AkumaAI API Error:", error);
    return null;
  }
};

export { uploadStateFile, fetchJobInfo, fetchJobInfoSafe };
