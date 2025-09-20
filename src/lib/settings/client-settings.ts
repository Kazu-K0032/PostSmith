import { PutSettingsData } from "@/types/settings.types";
import { TabContext } from "@/types/global.types";
import { apiGet, apiPost, apiPut, apiDelete } from "./settings.helpers";
import type {
  PostSettingsData,
  GetSelectionsResponse,
  SelectionDto,
  CreateTabData,
  UpdateTabData,
} from "./settings.types";

// ===== エンドポイント定義 =====
const SETTINGS_ENDPOINT = "/api/settings";
const AUTH_SELECTIONS_ENDPOINT = "/api/settings/auth-selections";
const TABS_ENDPOINT = "/api/settings/tabs";
const AI_PATTERN_ENDPOINT = "/api/settings/pattern/ai";
const SYSTEM_PATTERN_ENDPOINT = "/api/settings/pattern/system";

// ===== 型定義 =====

// 使用されていないため削除
// interface GetAllTabsResponse {
//   data: Record<string, TabData[]>;
// }

// ===== 一般設定関連 =====

/**
 * 設定を保存
 * @param idToken 認証トークン
 * @param data 保存する設定データ
 */
export const postSettings = async (idToken: string, data: PostSettingsData) => {
  await apiPost(SETTINGS_ENDPOINT, idToken, {
    provider: data.provider,
    tabLabel: data.tabLabel,
    credentialFields: data.credentialFields,
    credentialFiles: data.credentialFiles,
  });
};

/**
 * 設定を取得
 * @param idToken 認証トークン
 * @returns 設定データ
 */
export const getSettings = async (idToken: string) => {
  return apiGet(SETTINGS_ENDPOINT, idToken);
};

/**
 * 設定を更新
 * @param idToken 認証トークン
 * @param data 更新する設定データ
 */
export const putSettings = async (idToken: string, data: PutSettingsData) => {
  await apiPut(SETTINGS_ENDPOINT, idToken, {
    tabId: data.tabId,
    credentialFields: data.credentialFields,
    credentialFiles: data.credentialFiles,
  });
};

/**
 * 設定を削除
 * @param idToken 認証トークン
 * @param tabId 削除する設定のID
 */
export const deleteSettingsByTabId = async (idToken: string, tabId: string) => {
  await apiDelete(`${SETTINGS_ENDPOINT}?tabId=${tabId}`, idToken);
};

// ===== 認証選択関連 =====

/**
 * 保存済みの認証タブをロード
 * @param idToken 認証トークン
 * @param context コンテキスト
 * @returns 選択状態の配列
 */
export const getSelections = async (
  idToken: string,
  context: TabContext,
): Promise<GetSelectionsResponse> => {
  return apiGet<GetSelectionsResponse>(
    `${AUTH_SELECTIONS_ENDPOINT}?context=${context}`,
    idToken,
  );
};

/**
 * 選択状態を保存
 * @param idToken 認証トークン
 * @param params 保存パラメータ
 * @returns 保存結果
 */
export const saveSelection = async (
  idToken: string,
  params: {
    context: TabContext;
    mode: SelectionDto["mode"];
    apiTabId: string | null;
  },
) => {
  return apiPost(AUTH_SELECTIONS_ENDPOINT, idToken, params);
};

// ===== タブ関連 =====

/**
 * タブ一覧を取得
 * @param idToken 認証トークン
 * @param provider プロバイダー
 * @returns タブ一覧
 */
export const getTabs = async (idToken: string, provider: string) => {
  try {
    return await apiGet(`${TABS_ENDPOINT}?provider=${provider}`, idToken);
  } catch (error) {
    // サーバーエラーの場合は空のタブ配列を返す
    console.warn(`タブ取得エラー (${provider}):`, error);
    return {
      data: {
        tabs: [],
      },
    };
  }
};

/**
 * タブを作成
 * @param idToken 認証トークン
 * @param data タブ作成データ
 * @returns 作成されたタブ
 */
export const createTab = async (idToken: string, data: CreateTabData) => {
  return apiPost(TABS_ENDPOINT, idToken, data);
};

/**
 * タブを更新
 * @param idToken 認証トークン
 * @param data タブ更新データ
 * @returns 更新されたタブ
 */
export const updateTab = async (idToken: string, data: UpdateTabData) => {
  return apiPut(TABS_ENDPOINT, idToken, data);
};

/**
 * タブを削除
 * @param idToken 認証トークン
 * @param tabId タブID
 */
export const deleteTab = async (idToken: string, tabId: string) => {
  await apiDelete(`${TABS_ENDPOINT}?tabId=${tabId}`, idToken);
};

/**
 * 全プロバイダーのタブを一括取得
 * @param idToken 認証トークン
 * @returns 全プロバイダーのタブデータ
 */
export const getAllTabs = async (idToken: string) => {
  try {
    const endpoint = SETTINGS_ENDPOINT;
    const absoluteUrl = `${window.location.origin}${endpoint}`;
    const response = await fetch(absoluteUrl, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseText = await response.text();
    const json = JSON.parse(responseText);

    // apiSectionsからデータを構築
    const apiSections = json?.data?.apiSections || [];

    // プロバイダーごとにタブをグループ化
    const groupedTabs: Record<string, unknown[]> = {};

    apiSections.forEach((section: unknown) => {
      const sectionObj = section as { provider?: string; tabs?: unknown[] };
      const originalProvider = sectionObj.provider;

      // プロバイダー名の正規化マッピング
      const providerMapping: Record<string, string> = {
        twitter: "X",
        OPENAI: "OPENAI",
        AKUMA_AI: "AKUMA_AI",
        X: "X",
      };

      const normalizedProvider =
        providerMapping[originalProvider || ""] || originalProvider;

      if (
        normalizedProvider &&
        sectionObj.tabs &&
        Array.isArray(sectionObj.tabs)
      ) {
        if (!groupedTabs[normalizedProvider]) {
          groupedTabs[normalizedProvider] = [];
        }
        // タブデータにlabelフィールドが含まれていることを確認
        const processedTabs = sectionObj.tabs.map((tab: unknown) => {
          const tabObj = tab as {
            id: string;
            label: string;
            [key: string]: unknown;
          };
          return {
            ...tabObj,
            label: tabObj.label || tabObj.id, // labelがない場合はidをフォールバック
          };
        });
        groupedTabs[normalizedProvider].push(...processedTabs);
      }
    });

    return groupedTabs;
  } catch (error) {
    console.error("getAllTabs error:", error);
    return {};
  }
};

/**
 * AI要件設定を取得
 * @param idToken 認証トークン
 * @returns AI要件設定
 */
export const getAiPatternSetting = async (idToken: string) => {
  return apiGet(AI_PATTERN_ENDPOINT, idToken);
};

/**
 * AI要件設定を保存・更新
 * @param idToken 認証トークン
 * @param params 保存パラメータ
 * @returns 保存された設定
 */
export const upsertAiPatternSetting = async (
  idToken: string,
  params: {
    requirementsSummary: string;
    requirementsDetail: string;
    tags?: string[];
  },
) => {
  return apiPost(AI_PATTERN_ENDPOINT, idToken, params);
};

/**
 * システムパターン設定を取得
 * @param idToken 認証トークン
 * @returns システムパターン設定
 */
export const getSystemPatternSetting = async (idToken: string) => {
  return apiGet(SYSTEM_PATTERN_ENDPOINT, idToken);
};

/**
 * システムパターン設定を保存・更新
 * @param idToken 認証トークン
 * @param params 保存パラメータ
 * @returns 保存された設定
 */
export const upsertSystemPatternSetting = async (
  idToken: string,
  params: { patternType: string; words?: string[] },
) => {
  return apiPost(SYSTEM_PATTERN_ENDPOINT, idToken, params);
};
