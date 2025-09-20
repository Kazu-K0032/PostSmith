/**
 * OpenAI APIを使用した関数
 */
import { MOCK_RESPONSE_LYRICS, MOCK_RESPONSE_SCENE } from "@/mocks/mockLyrics";
import { config } from "@/constants/config";

/**
 * OpenAI APIを使用して整形処理を行う
 * @param lyrics 歌詞
 * @returns
 */
export const postOpenAi = async (lyrics: string, type: "lyrics" | "scene") => {
  let body;
  if (type === "lyrics") {
    body = { lyrics };
  } else {
    body = { lyrics };
  }
  const response = await fetch(config.openAI.api.POST_OPEN_AI, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(config.openAI.errorMsg.FAILED_TO_POST_OPEN_AI);
  }
  const data = await response.json();
  return data;
};

/**
 * モックデータ用の関数
 */
export const mockPostOpenAi = async (type: "lyrics" | "scene") => {
  let data;
  if (type === "lyrics") {
    data = {
      lyrics: MOCK_RESPONSE_LYRICS,
    };
  } else {
    data = {
      lyrics: MOCK_RESPONSE_SCENE,
    };
  }
  return data;
};

/**
 * モックデータ用の情景の整形
 */
export const getSampleLyrics = async () => {
  const data = {
    lyrics: MOCK_RESPONSE_SCENE,
  };
  return data;
};
