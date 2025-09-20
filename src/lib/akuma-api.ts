import {
  getFromSecretManager,
  generateUserSecretId,
} from "@/lib/secret-manager/shared";

/**
 * akuma.ai認証情報を取得
 */
async function getAkumaCredential(userId: string) {
  try {
    const secretId = generateUserSecretId(userId, "akuma_credential");
    const secretValue = await getFromSecretManager(secretId);

    if (!secretValue) {
      throw new Error("認証情報が見つかりません");
    }

    // state.jsonファイルの内容を解析
    const stateJsonData = JSON.parse(secretValue);

    // アクセストークンを抽出
    const accessToken = extractAccessTokenFromStateJson(stateJsonData);

    if (!accessToken) {
      throw new Error("アクセストークンが見つかりません");
    }

    return {
      access_token: accessToken,
      stateJsonData, // 元のstate.jsonデータも返す
    };
  } catch {
    throw new Error("認証情報の取得に失敗しました");
  }
}

/**
 * akuma.ai APIを使用して生成イラスト情報を取得
 * ※実際のakuma.ai APIの仕様に合わせて調整が必要
 */
export async function fetchGeneratedIllustrations(userId: string) {
  try {
    const credential = await getAkumaCredential(userId);

    // akuma.ai APIにリクエスト
    const response = await fetch("https://api.akuma.ai/v1/illustrations", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${credential.access_token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        `akuma.ai API error: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error: unknown) {
    console.error("akuma.ai API呼び出しエラー:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    throw new Error(`生成イラスト情報の取得に失敗しました: ${errorMessage}`);
  }
}

/**
 * 特定のイラストの詳細情報を取得
 */
export async function fetchIllustrationDetail(
  userId: string,
  illustrationId: string,
) {
  try {
    const credential = await getAkumaCredential(userId);

    const response = await fetch(
      `https://api.akuma.ai/v1/illustrations/${illustrationId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${credential.access_token}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(
        `akuma.ai API error: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error: unknown) {
    console.error("akuma.ai API呼び出しエラー:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    throw new Error(`イラスト詳細情報の取得に失敗しました: ${errorMessage}`);
  }
}

/**
 * アクセストークンの有効性をチェック
 */
export async function validateAkumaCredential(
  userId: string,
): Promise<boolean> {
  try {
    const credential = await getAkumaCredential(userId);

    // 簡単なAPI呼び出しでトークンの有効性を確認
    const response = await fetch("https://api.akuma.ai/v1/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${credential.access_token}`,
        "Content-Type": "application/json",
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}

interface StateJsonCookie {
  name: string;
  value: string;
  domain: string;
  path: string;
  expires: number;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string;
}

interface StateJsonData {
  cookies: StateJsonCookie[];
  origins: Array<{
    origin: string;
    localStorage: Array<{
      name: string;
      value: string;
    }>;
  }>;
}

/**
 * state.jsonファイルからアクセストークンを抽出
 * @param stateJsonData state.jsonファイルの内容
 * @returns アクセストークン
 */
export function extractAccessTokenFromStateJson(
  stateJsonData: StateJsonData,
): string | null {
  try {
    // state.jsonファイルからnext-authのセッショントークンを探す
    const cookies = stateJsonData.cookies || [];
    const sessionCookie = cookies.find(
      (cookie: StateJsonCookie) =>
        cookie.name === "__Secure-next-auth.session-token",
    );

    if (sessionCookie) {
      // セッショントークンからアクセストークンを抽出する処理
      // 実際の実装では、セッショントークンをデコードしてアクセストークンを取得
      return sessionCookie.value;
    }

    return null;
  } catch (error) {
    console.error("アクセストークン抽出エラー:", error);
    return null;
  }
}
