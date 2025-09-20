export interface ApiResponse<T = unknown> {
  data: T;
}

/**
 * 認証ヘッダーを生成
 */
export const createAuthHeaders = (idToken: string, contentType?: string) => {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${idToken}`,
  };

  if (contentType) {
    headers["Content-Type"] = contentType;
  }

  return headers;
};

/**
 * レスポンスからデータを抽出
 */
export const extractData = <T>(json: unknown): T => {
  if (json && typeof json === "object" && json !== null && "data" in json) {
    const jsonObj = json as { data: unknown };
    const result = jsonObj.data as T;
    return result;
  }
  return json as T;
};

/**
 * 共通のfetch処理
 */
export const apiFetch = async <T>(
  url: string,
  options: RequestInit = {},
): Promise<T> => {
  const response = await fetch(url, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `API呼び出しに失敗しました: ${response.status}`,
    );
  }

  const json = await response.json();
  const result = extractData<T>(json);
  return result;
};

/**
 * GETリクエストの共通処理
 */
export const apiGet = async <T>(
  url: string,
  idToken: string,
  options: RequestInit = {},
): Promise<T> => {
  const result = await apiFetch<T>(url, {
    ...options,
    headers: {
      ...createAuthHeaders(idToken),
      ...options.headers,
    },
  });
  return result;
};

/**
 * POSTリクエストの共通処理
 */
export const apiPost = async <T>(
  url: string,
  idToken: string,
  data: Record<string, unknown> | object,
  options: RequestInit = {},
): Promise<T> => {
  return apiFetch<T>(url, {
    ...options,
    method: "POST",
    headers: {
      ...createAuthHeaders(idToken, "application/json"),
      ...options.headers,
    },
    body: JSON.stringify(data),
  });
};

/**
 * PUTリクエストの共通処理
 */
export const apiPut = async <T>(
  url: string,
  idToken: string,
  data: Record<string, unknown> | object,
  options: RequestInit = {},
): Promise<T> => {
  return apiFetch<T>(url, {
    ...options,
    method: "PUT",
    headers: {
      ...createAuthHeaders(idToken, "application/json"),
      ...options.headers,
    },
    body: JSON.stringify(data),
  });
};

/**
 * DELETEリクエストの共通処理
 */
export const apiDelete = async <T>(
  url: string,
  idToken: string,
  options: RequestInit = {},
): Promise<T> => {
  return apiFetch<T>(url, {
    ...options,
    method: "DELETE",
    headers: {
      ...createAuthHeaders(idToken),
      ...options.headers,
    },
  });
};
