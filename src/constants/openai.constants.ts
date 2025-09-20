/**
 * OpenAI APIで利用可能なモデル
 */
import type { OpenAiModel } from "@/types/openai.types";

/**
 * OpenAI APIのエンドポイント
 */
export const OPEN_AI_ENDPOINT = {
  POST_OPEN_AI: "/api/openAi",
} as const;

/**
 * クライアントから使用可能なOpenAIモデルの型
 */
export const OPENAI_MODELS = {
  // GPT-3.5 モデル
  GPT_3_5_TURBO: "gpt-3.5-turbo" as OpenAiModel,
  GPT_3_5_TURBO_16K: "gpt-3.5-turbo-16k" as OpenAiModel,

  // GPT-4o モデル
  GPT_4_O: "gpt-4o" as OpenAiModel,
  GPT_4_O_MINI: "gpt-4o-mini" as OpenAiModel,

  // その他のモデル
  GPT_3_5_TURBO_INSTRUCT: "gpt-3.5-turbo-instruct" as OpenAiModel,
} as const;
