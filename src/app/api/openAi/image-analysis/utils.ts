import fs from "fs";
import { getClient } from "@/app/api/openAi/utils/instance";
import { MAX_TOKENS, OPENAI_MODEL } from "./imageAnalysisData";

/** @see https://platform.openai.com/settings/organization/billing/overview OpenAIの課金情報 */

/**
 * 画像ファイルの存在確認
 * @param imagePath 画像ファイルのパス
 * @returns 画像ファイルが存在するかどうか
 */
export const checkImageFileExists = (imagePath: string): boolean => {
  return fs.existsSync(imagePath);
};

/**
 * プロンプトメッセージを設定
 * @param body リクエストボディ
 * @returns プロンプトメッセージ
 */
export const setPromptMessage = (body: unknown) => {
  const prompt = `この画像について、以下の観点から分析して

# 分析内容
1. キャラクターの表情や雰囲気から読み取れる心情
2. このキャラクターが言いそうなセリフ

# キャラクター情報
${JSON.stringify(body)}

# 回答フォーマット
タイトル: 情景を表すタイトル
一言: キャラクターが言いそうなセリフ

# 注意事項
- 画像がOpenAIのコンテンツポリシーに違反する場合はタグ情報のみから分析して
- ポジティブで親しみやすい内容で分析して
- #回答フォーマット 以外の文字列は返さないで
- 解析できない場合はタグ情報からキャラクターを想像して分析して
- 必ず #回答フォーマット に従って返して
`;
  return prompt;
};

/**
 * 画像URLから画像を取得してBase64エンコード
 * @param imageUrl 画像URL
 * @returns 画像のBase64エンコード
 */
export const fetchImageAsBase64 = async (imageUrl: string): Promise<string> => {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error("画像の取得に失敗しました");
  }

  const imageBuffer = await imageResponse.arrayBuffer();
  const imgB64 = Buffer.from(imageBuffer).toString("base64");
  return `data:image/webp;base64,${imgB64}`;
};

/**
 * 画像分析を実行
 */
export const analyzeImage = async (
  dataUrl: string,
  body: unknown,
  userId: string,
) => {
  const client = await getClient(userId);
  const response = await client.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      {
        role: "system",
        content:
          "あなたは画像分析の専門家です。画像の全体的な雰囲気や印象を分析し、ポジティブで建設的な観点から回答してください。常に親しみやすく、一般的な内容で分析を行ってください。",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: setPromptMessage(body),
          },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ],
    max_tokens: MAX_TOKENS,
  });

  return response.choices?.[0]?.message?.content;
};

/**
 * タグ情報のみで分析を実行（フォールバック）
 */
export const analyzeTagsOnly = async (tags: string[], userId: string) => {
  try {
    const client = await getClient(userId);
    const fallbackResponse = await client.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        {
          role: "system",
          content:
            "あなたはアニメ・イラストのキャラクター分析専門家です。タグ情報からキャラクターの特徴を分析し、適切なセリフを提案してください。",
        },
        {
          role: "user",
          content: setPromptMessageTagsOnly(tags),
        },
      ],
      max_tokens: MAX_TOKENS,
    });

    return fallbackResponse.choices?.[0]?.message?.content;
  } catch (error) {
    console.error("タグ分析エラー:", error);

    // OpenAI APIが利用できない場合、タグ情報をそのまま返す
    if (
      error instanceof Error &&
      (error.message.includes("401") ||
        error.message.includes("Incorrect API key"))
    ) {
      throw new Error(
        "OpenAI APIキーが無効です。設定ページでAPIキーを確認・更新してください。",
      );
    }

    // その他のエラーの場合
    throw new Error("OpenAI APIの呼び出しに失敗しました。");
  }
};

/**
 * エラーメッセージかどうかを判定
 * @param result 分析結果
 * @returns エラーメッセージかどうか
 */
export const isErrorMessage = (result: string): boolean => {
  return (
    result.includes("申し訳ありません") ||
    result.includes("コメントすることができません") ||
    result.includes("お応えできません")
  );
};

const setPromptMessageTagsOnly = (tags: string[]) => {
  return `以下のタグ情報から、キャラクターの情景とセリフを分析して

# タグ情報
${JSON.stringify(tags)}

# 回答フォーマット
タイトル: 情景を表すタイトル
一言: キャラクターが言いそうなセリフ

# 注意事項
- 画像がOpenAIのコンテンツポリシーに違反する場合はタグ情報のみから分析して
- ポジティブで親しみやすい内容で分析して
- #回答フォーマット 以外の文字列は返さないで
- 解析できない場合はタグ情報からキャラクターを想像して分析して
- 必ず #回答フォーマット に従って返して
`;
};
