/**
 * 画像分析用のAPI呼び出し関数
 * @returns 画像分析結果
 */
const postOpenAiImageAnalysis = async (imageUrl: string, tags: string[]) => {
  const response = await fetch("/api/openAi/image-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl, tags }),
  });

  if (!response.ok) {
    throw new Error(`APIエラー: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export { postOpenAiImageAnalysis };
