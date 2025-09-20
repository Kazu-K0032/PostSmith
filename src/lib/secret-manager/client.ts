/**
 * Secret Manager専用API通信窓口
 */

import {
  SecretManagerResponse,
  SecretManagerDetailedResponse,
  SecretManagerActualResponse,
  SecretManagerSaveRequest,
} from "./types";
import type {
  SecretManagerBatchRequest,
  SecretManagerBatchResponse,
} from "@/types/settings.types";

const SECRETS_ENDPOINT = "/api/secret-manager";

/**
 * Secret Managerから認証情報を取得
 * @param idToken 認証トークン
 * @param userId ユーザーID（未使用・互換のため残置）
 * @param secretKey シークレットキー
 * @returns 認証情報の値
 */
export const getSecretValue = async (
  idToken: string,
  userId: string,
  secretKey: string,
): Promise<string> => {
  try {
    const url = `${SECRETS_ENDPOINT}?secretKey=${encodeURIComponent(secretKey)}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    if (!response.ok) {
      console.error(
        "getSecretValue HTTPエラー:",
        response.status,
        response.statusText,
      );
      return "";
    }
    const data = await response.json();
    // 型ガード関数
    const isDetailedResponse = (
      data:
        | SecretManagerResponse
        | SecretManagerDetailedResponse
        | SecretManagerActualResponse,
    ): data is SecretManagerDetailedResponse => {
      return (
        data.success &&
        typeof data.data === "object" &&
        data.data !== null &&
        "data" in data.data &&
        "exists" in data.data
      );
    };

    const isActualResponse = (
      data:
        | SecretManagerResponse
        | SecretManagerDetailedResponse
        | SecretManagerActualResponse,
    ): data is SecretManagerActualResponse => {
      return (
        data.success &&
        typeof data.data === "object" &&
        data.data !== null &&
        "data" in data.data &&
        !("exists" in data.data)
      );
    };

    const isSimpleResponse = (
      data:
        | SecretManagerResponse
        | SecretManagerDetailedResponse
        | SecretManagerActualResponse,
    ): data is SecretManagerResponse => {
      return data.success && "exists" in data;
    };

    // シンプルレスポンス構造の場合（優先）
    if (isSimpleResponse(data)) {
      if (data.exists && typeof data.data === "string") {
        return data.data;
      }
    }

    // 詳細レスポンス構造（二重構造）の場合
    if (isDetailedResponse(data)) {
      const innerData = data.data;
      if (
        innerData.success &&
        innerData.exists &&
        typeof innerData.data === "string"
      ) {
        return innerData.data;
      }
    }

    // 実際のレスポンス構造の場合
    if (isActualResponse(data)) {
      const innerData = data.data;
      if (innerData.success && typeof innerData.data === "string") {
        return innerData.data;
      }
    }
    return "";
  } catch (error) {
    console.error("getSecretValue エラー:", error);
    return "";
  }
};

/**
 * Secret Managerに認証情報を保存
 * @param idToken 認証トークン
 * @param userId ユーザーID
 * @param secretKey シークレットキー
 * @param secretValue 認証情報の値
 * @returns 保存結果
 */
export const saveSecretValue = async (
  idToken: string,
  userId: string,
  secretKey: string,
  secretValue: string,
): Promise<boolean> => {
  try {
    const requestBody: SecretManagerSaveRequest = {
      secretKey,
      secretValue,
    };

    const response = await fetch(SECRETS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      let errorText = "";
      try {
        errorText = await response.text();
      } catch {
        errorText = "レスポンステキストの取得に失敗";
      }

      console.error("Secret Manager保存失敗:", {
        status: response.status,
        statusText: response.statusText,
        secretKey,
        errorText,
        url: SECRETS_ENDPOINT,
      });
      return false;
    }

    const result = await response.json();

    if (result.success !== true) {
      console.error("Secret Manager保存レスポンスが失敗:", result);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Secret Manager保存エラー:", error);
    return false;
  }
};

/**
 * Secret Managerから複数の認証情報を一括取得
 * @param idToken 認証トークン
 * @param userId ユーザーID（未使用・互換のため残置）
 * @param secretKeys シークレットキーの配列
 * @returns 認証情報のマップ
 */
export const getSecretValuesBatch = async (
  idToken: string,
  userId: string,
  secretKeys: string[],
): Promise<Record<string, string>> => {
  try {
    const requestBody: SecretManagerBatchRequest = {
      secretKeys,
    };

    // キャッシュを確実に無効にするため、タイムスタンプを追加
    const url = `${SECRETS_ENDPOINT}?_t=${Date.now()}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn("バッチ取得APIエラー:", response.status);
      return {};
    }

    const responseText = await response.text();
    const data: SecretManagerBatchResponse = JSON.parse(responseText);

    const results: Record<string, string> = {};

    // 結果をマップに変換（/api/secret-manager の POST は { success, results } を返す）
    const payload = data.results || {};
    Object.entries(payload).forEach(([key, value]) => {
      const typedValue = value as {
        data: string | Record<string, unknown>;
        exists: boolean;
      };
      if (
        typedValue?.exists &&
        typedValue.data &&
        typedValue.data.toString().trim() !== ""
      ) {
        results[key] = typedValue.data.toString();
      }
    });

    return results;
  } catch (error) {
    console.warn("バッチ取得エラー:", error);
    return {};
  }
};

/**
 * 複数のシークレットを一括取得
 * @param idToken 認証トークン
 * @param secretKeys シークレットキーの配列
 * @returns シークレットキーと値のマップ
 */
export const getBulkSecrets = async (idToken: string, secretKeys: string[]) => {
  const secretKeysParam = secretKeys.join(",");
  const response = await fetch(
    `${SECRETS_ENDPOINT}/bulk?secretKeys=${encodeURIComponent(secretKeysParam)}`,
    {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("シークレットの一括取得に失敗しました");
  }

  const data = await response.json();
  return data.data;
};
