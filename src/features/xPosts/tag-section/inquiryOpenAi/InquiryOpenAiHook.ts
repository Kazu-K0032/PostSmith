"use client";

import { useState } from "react";
import { postOpenAiImageAnalysis } from "@/lib/api/openAi";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

interface InquiryResult {
  title: string;
  girlLine: string;
}

interface InquireProps {
  imageUrl: string; // 画像URL（後方互換性のため残すが使用しない）
  tags: string[]; // タグリスト
  selectedAuthTabs?: SelectedAuthTab[]; // 選択された認証タブ
}

const useInquiryOpenAi = () => {
  // ローディング中かどうか
  const [loading, setLoading] = useState(false);
  // OpenAI APIの通信結果
  const [result, setResult] = useState<InquiryResult | null>(null);
  // エラー
  const [error, setError] = useState<string | null>(null);

  // タグ情報からOpenAIに問い合わせ（画像なし）
  const inquire = async ({ imageUrl, tags }: InquireProps) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 画像分析APIを呼び出し
      const response = await postOpenAiImageAnalysis(imageUrl, tags);
      if (response.success && response.result) {
        // 結果からタイトルと一言を抽出
        const lines = response.result.split("\n");
        let title = "";
        let girlLine = "";

        for (const line of lines) {
          if (line.includes("タイトル:")) {
            title = line.replace("タイトル:", "").trim();
          } else if (line.includes("一言:")) {
            girlLine = line.replace("一言:", "").trim();
          }
        }

        setResult({ title, girlLine });
      } else {
        setError(response.error || "分析に失敗しました");
      }
    } catch (error) {
      console.error("[inquire] 画像分析エラー:", error);
      setError("画像分析中にエラーが発生しました");
    }
    setLoading(false);
  };

  return { loading, result, error, inquire };
};

export { useInquiryOpenAi };
