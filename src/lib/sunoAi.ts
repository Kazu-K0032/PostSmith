/**
 * Suno AI APIを使用した関数
 */
import { config } from "@/constants/config";
import { MOCK_SUNO_AI_RESPONSE_URL_LIST } from "@/mocks/mockLyrics";

/**
 * 歌詞を送信する
 * @param lyrics 歌詞
 * @returns
 */
export const postSunoAi = async (lyrics: string) => {
  const response = await fetch(config.sunoAI.api.POST_LYRICS, {
    method: "POST",
    body: JSON.stringify({ lyrics }),
  });
  if (!response.ok) {
    throw new Error(config.sunoAI.errorMsg);
  }
  const data = await response.json();
  return data;
};

/**
 * モックデータ用の関数
 */
export const mockPostSunoAi = async () => {
  const data = {
    urlList: MOCK_SUNO_AI_RESPONSE_URL_LIST,
  };
  return data;
};
