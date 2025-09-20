import axios from "axios";

const SESSION_ENDPOINT = "/api/auth/session";
const USER_ENDPOINT = "/api/auth/users";

// 開発環境では相対パス、本番環境ではbaseURLを使用
const isDevelopment = process.env.NODE_ENV === "development";
const baseURL = isDevelopment ? "" : process.env.NEXT_PUBLIC_BASE_URL || "";

const apiClient = axios.create({
  baseURL,
  timeout: 30000, // タイムアウトを30秒に延長
  withCredentials: true, // クッキーを含める
});

/**
 * セッションを設定するAPI
 * @param idToken Firebase ID Token
 * @returns セッション情報
 */
export const setSession = async (idToken: string) => {
  const response = await apiClient.post(SESSION_ENDPOINT, { idToken });
  return response.data;
};

/**
 * セッションを取得するAPI
 * @returns セッション情報
 */
export const getSession = async () => {
  const response = await apiClient.get(SESSION_ENDPOINT);
  return response.data;
};

/**
 * セッションを削除するAPI
 * @returns 削除結果
 */
export const clearSession = async () => {
  const response = await apiClient.delete(SESSION_ENDPOINT);
  return response.data;
};

// 既存のインポートとの互換性のため、deleteSessionとしてもエクスポート
export const deleteSession = clearSession;

/**
 * ユーザー作成API
 * @param idToken Firebase ID Token
 * @returns 作成されたユーザー情報
 */
export const createUser = async (idToken: string) => {
  try {
    const response = await apiClient.post(USER_ENDPOINT, { idToken });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.error || "ユーザーの作成に失敗しました");
    }
    throw error;
  }
};

/**
 * ユーザー情報取得API
 * @param idToken Firebase ID Token
 * @returns ユーザー情報
 */
export const getUser = async (idToken: string) => {
  try {
    const response = await apiClient.get(USER_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorWithStatus = error as Error & { status: number };
      errorWithStatus.status = error.response.status;
      throw errorWithStatus;
    }
    throw error;
  }
};

/**
 * ユーザー情報更新API
 * @param idToken Firebase ID Token
 * @param userData 更新するユーザーデータ
 * @returns 更新されたユーザー情報
 */
export const updateUser = async (
  idToken: string,
  userData: { displayName?: string; avatarUrl?: string },
) => {
  try {
    const response = await apiClient.put(USER_ENDPOINT, userData, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.error || "ユーザー情報の更新に失敗しました");
    }
    throw error;
  }
};

/**
 * ユーザー削除API
 * @param idToken Firebase ID Token
 * @returns 削除結果
 */
export const deleteUser = async (idToken: string) => {
  try {
    const response = await apiClient.delete(USER_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorData = error.response.data;
      throw new Error(errorData.error || "ユーザーの削除に失敗しました");
    }
    throw error;
  }
};
