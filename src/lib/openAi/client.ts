import { OPENAI_MODELS, OPEN_AI_ENDPOINT } from "@/constants/openai.constants";
import type { OpenAiModel } from "@/types/openai.types";

/**
 * OpenAI APIを使用して必要なメッセージを生成する
 * @param systemPrompt messagesのsystem
 * @param userPrompt messagesのuser
 * @param model 使用するモデル（デフォルト: "gpt-3.5-turbo"）
 * @param maxWordCount 出力文字の最大数（デフォルト: 200）
 * @param maxTokens 最大トークン数（デフォルト: 1000）
 * @param temperature 温度パラメータ（デフォルト: 0.7）
 * @returns OpenAI APIの応答
 */
export const fetchOpenAi = async (
  systemPrompt: string,
  userPrompt: string,
  model: OpenAiModel = OPENAI_MODELS.GPT_3_5_TURBO,
  maxWordCount: number = 200,
  maxTokens: number = 1000,
  temperature: number = 0.7,
  apiKey?: string,
): Promise<string> => {
  if (!apiKey) throw new Error("OpenAI APIキーが未設定です");

  const response = await fetch(OPEN_AI_ENDPOINT.POST_OPEN_AI, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemPrompt,
      userPrompt,
      model,
      maxWordCount,
      maxTokens,
      temperature,
      apiKey,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `APIリクエストに失敗しました: ${response.status}`);
  }

  const data = await response.json();
  return data.data?.message || data.message || "応答を生成できませんでした";
};
