import {
  AKUMA_AI_SERVICE_DOMAIN,
  AKUMA_AI_SERVICE_ORIGIN,
  AUTH_FILE,
} from "@/constants/settings.constants";
import { API_CREDENTIAL_FILE_KIND } from "@/constants/prisma.constants";
import { CredentialFile } from "@/types/settings.types";

interface Cookie {
  name: string;
  value: string;
  domain: string;
  path: string;
  expires: number;
  httpOnly: boolean;
  secure: boolean;
  sameSite: string;
}

interface Origin {
  origin: string;
  localStorage: Array<{
    name: string;
    value: string;
  }>;
}

interface StateJsonData {
  cookies: Cookie[];
  origins: Origin[];
}

/**
 * ファイルがJSONファイルかどうかを判定
 * @param file ファイル
 * @returns JSONファイルかどうか
 */
export const isJsonFile = (file: File): boolean => {
  return (
    file.name.endsWith(`.${AUTH_FILE.extension}`) ||
    file.type === AUTH_FILE.mimeType
  );
};

/**
 * JSONファイルの内容が有効かどうかを検証
 * @param fileContent ファイルの内容
 * @returns 有効なJSONかどうか
 */
export const isValidJsonContent = (fileContent: string): boolean => {
  try {
    JSON.parse(fileContent);
    return true;
  } catch {
    return false;
  }
};

/**
 * ファイルがanirole.comの認証ファイルかどうかを判定
 * @param file ファイル
 * @param fileContent ファイルの内容
 * @returns anirole.comの認証ファイルかどうか
 */
export const isAkumaAiAuthFile = async (
  file: File,
  fileContent: string,
): Promise<boolean> => {
  if (!isJsonFile(file)) {
    return false;
  }
  if (!isValidJsonContent(fileContent)) {
    return false;
  }

  try {
    const jsonData = JSON.parse(fileContent) as StateJsonData;

    if (
      typeof jsonData !== "object" ||
      jsonData === null ||
      !Array.isArray(jsonData.cookies) ||
      !Array.isArray(jsonData.origins) ||
      jsonData.cookies.length === 0 ||
      jsonData.origins.length === 0
    ) {
      return false;
    }

    // anirole.comドメインの確認（旧akuma.aiも含む）
    const hasAniroleDomain = jsonData.cookies.some(
      (cookie: Cookie) =>
        cookie.domain === AKUMA_AI_SERVICE_DOMAIN ||
        cookie.domain === `.${AKUMA_AI_SERVICE_DOMAIN}` ||
        cookie.domain === "akuma.ai" ||
        cookie.domain === ".akuma.ai",
    );

    // anirole.comのoriginの確認（旧akuma.aiも含む）
    const hasAniroleOrigin = jsonData.origins.some(
      (origin: Origin) =>
        origin.origin === AKUMA_AI_SERVICE_ORIGIN ||
        origin.origin === "https://akuma.ai",
    );

    // 簡潔な検証条件：anirole.comドメインのクッキーとオリジンが存在する
    const result = hasAniroleDomain && hasAniroleOrigin;

    return result;
  } catch {
    return false;
  }
};

/**
 * ファイルのSHA-256ハッシュを計算
 * @param file ファイル
 * @returns SHA-256ハッシュ値
 */
export const calculateFileHash = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
};

/**
 * ファイルからCredentialFileオブジェクトを生成
 * @param file ファイル
 * @param fileContent ファイルの内容
 * @returns CredentialFileオブジェクト
 */
export const createCredentialFile = async (
  file: File,
  fileContent: string,
): Promise<CredentialFile> => {
  const isAkumaAuthFile = await isAkumaAiAuthFile(file, fileContent);

  // Secret ManagerのシークレットIDを生成
  const timestamp = Date.now();
  const secretId = `file_${timestamp}_${file.name.replace(/[^a-zA-Z0-9]/g, "_")}`;

  return {
    fileKind: isAkumaAuthFile
      ? API_CREDENTIAL_FILE_KIND.AKUMA_STATE_JSON
      : API_CREDENTIAL_FILE_KIND.OTHER,
    secretId,
    fileName: file.name, // 実際のファイル名を保存
  };
};

/**
 * ファイルの内容を読み取り
 * @param file ファイル
 * @returns ファイルの内容
 */
export const readFileContent = async (file: File): Promise<string> => {
  return await file.text();
};

/**
 * 日付をフォーマット
 * @param dateString ISO日付文字列
 * @returns フォーマットされた日付文字列
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
