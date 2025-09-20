interface OpenAiConfig {
  apiKey: string;
}

interface OpenAiAuthState {
  isAuthenticated: boolean;
  config: OpenAiConfig;
}

/**
 * OpenAI認証状態をチェックして結果を返す
 * サイト読み込み段階から認証可能かどうかを判断
 * @returns 認証状態とOpenAI設定
 */
export function checkOpenAiAuth(): OpenAiAuthState {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || "";
  const isAuthenticated = !!apiKey;

  if (!isAuthenticated) {
    console.error(
      "OpenAI API認証に失敗しました。NEXT_PUBLIC_OPENAI_API_KEYが設定されていません。",
    );
    return {
      isAuthenticated: false,
      config: { apiKey: "" },
    };
  }

  return {
    isAuthenticated: true,
    config: { apiKey },
  };
}
