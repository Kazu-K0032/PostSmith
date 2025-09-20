import { NextRequest } from "next/server";
import type { OpenAiModel } from "@/types/openai.types";
import { OPENAI_MODELS } from "@/constants/openai.constants";
import { BaseController } from "../_server/utils/controller-base";
import { validateRequiredString } from "../_server/helpers/validation";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

class OpenAiController extends BaseController {
  static async generateText(req: NextRequest) {
    return BaseController.handlePublicRequestStatic(req, async () => {
      const body = await req.json();
      const {
        systemPrompt,
        userPrompt,
        model = OPENAI_MODELS.GPT_4_O as OpenAiModel,
        maxWordCount = 200,
        maxTokens = 1000,
        temperature = 0.7,
        apiKey,
      } = body;

      // 必須パラメータの検証
      const systemPromptError = validateRequiredString(
        systemPrompt,
        "systemPrompt",
      );
      if (systemPromptError) {
        throw new Error(systemPromptError);
      }

      const userPromptError = validateRequiredString(userPrompt, "userPrompt");
      if (userPromptError) {
        throw new Error(userPromptError);
      }

      // 認証タブに紐づくキー（クライアントから安全に渡す）を優先
      if (!apiKey) {
        throw new Error("OpenAI APIキーが指定されていません");
      }

      // OpenAI APIを呼び出し
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: "system",
                content: systemPrompt,
              },
              {
                role: "user",
                content: userPrompt,
              },
            ],
            max_tokens: maxTokens,
            temperature: temperature,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("OpenAI API エラー:", errorData);
        throw new Error("OpenAI APIの呼び出しに失敗しました");
      }

      const data = await response.json();
      let message =
        data.choices[0]?.message?.content || "応答を生成できませんでした";

      // maxWordCountに基づいて文字数を制限
      if (message.length > maxWordCount) {
        message = message.substring(0, maxWordCount) + "...";
      }

      return { message };
    });
  }
}

export async function POST(request: NextRequest) {
  return OpenAiController.generateText(request);
}
