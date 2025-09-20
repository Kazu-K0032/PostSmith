import { useState, useEffect, useCallback } from "react";
import useAuth from "@/hooks/auth/useAuth";
import {
  deleteSettingsByTabId,
  getSettings,
  postSettings,
  putSettings,
} from "@/lib/settings/client-settings";
import { CredentialField, CredentialFile } from "@/types/settings.types";
import type { ApiSection } from "./_shared/types/common.types";
import { handleApiError } from "./_shared/utils/errorHandler.utils";

export const useSettings = () => {
  const { user, loading: authLoading } = useAuth();
  const [apiSections, setApiSections] = useState<ApiSection[]>([]);
  const [loading, setLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSecretManagerReady, setIsSecretManagerReady] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // クライアントサイドでのみ実行されることを確認
  useEffect(() => {
    setIsClient(true);
  }, []);

  // 認証状態の監視
  useEffect(() => {
    if (user && isClient && !authLoading) {
      setIsAuthReady(true);
    } else {
      setIsAuthReady(false);
    }
  }, [user, isClient, authLoading]);

  // 認証とSecret Managerの準備が完了したかどうか
  const isReady = isAuthReady && isSecretManagerReady;

  /**
   * 設定データを取得
   * @returns 設定データ
   */
  const fetchSettings = useCallback(async () => {
    if (!user || !isClient || !isAuthReady) return;

    try {
      setLoading(true);
      setIsDataLoaded(false);
      const idToken = await user.getIdToken();

      const data = (await getSettings(idToken)) as {
        apiSections?: ApiSection[];
        tabs?: unknown[];
      };

      let sections = data?.apiSections || [];
      if (sections.length === 0 && data?.tabs) {
        console.log("🔄 tabsデータをapiSections形式に変換します");
        sections = [
          {
            id: "temp-section",
            provider: "AKUMA_AI", // 一時的な値
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tabs: data.tabs as ApiSection["tabs"],
          } as ApiSection,
        ];
      }

      setApiSections(sections);
      setIsDataLoaded(true);
    } catch (error) {
      console.error("❌ fetchSettings Error:", error);
      handleApiError(error, "設定取得");
      setIsDataLoaded(false);
    } finally {
      setLoading(false);
    }
  }, [user, isClient, isAuthReady]);

  /**
   * 設定データを保存
   * @param provider プロバイダー
   * @param tabLabel タブラベル
   * @param credentialFields 認証フィールド
   * @param credentialFiles 認証ファイル
   */
  const saveSettings = useCallback(
    async (
      provider: string,
      tabLabel: string,
      credentialFields: CredentialField[],
      credentialFiles: CredentialFile[] = [],
    ) => {
      if (!user || !isClient || !isAuthReady) return;

      try {
        setLoading(true);
        const idToken = await user.getIdToken();
        await postSettings(idToken, {
          provider,
          tabLabel,
          credentialFields,
          credentialFiles,
        });
        await fetchSettings();
      } catch (error) {
        handleApiError(error, "設定保存");
      } finally {
        setLoading(false);
      }
    },
    [user, isClient, isAuthReady, fetchSettings],
  );

  /**
   * 設定データを更新
   * @param tabId タブID
   * @param credentialFields 認証フィールド
   * @param credentialFiles 認証ファイル
   */
  const updateSettings = useCallback(
    async (
      tabId: string,
      credentialFields: CredentialField[],
      credentialFiles: CredentialFile[] = [],
    ) => {
      if (!user || !isClient || !isAuthReady) return;

      try {
        setLoading(true);
        const idToken = await user.getIdToken();

        const requestBody = {
          tabId,
          credentialFields,
          credentialFiles,
        };

        await putSettings(idToken, requestBody);
        await fetchSettings();
      } catch (error) {
        handleApiError(error, "設定更新");
      } finally {
        setLoading(false);
      }
    },
    [user, isClient, isAuthReady, fetchSettings],
  );

  /**
   * 設定データを削除
   * @param tabId タブID
   */
  const deleteSettings = useCallback(
    async (tabId: string) => {
      if (!user || !isClient || !isAuthReady) return;

      try {
        setLoading(true);
        const idToken = await user.getIdToken();
        await deleteSettingsByTabId(idToken, tabId);
        await fetchSettings();
      } catch (error) {
        handleApiError(error, "設定削除");
      } finally {
        setLoading(false);
      }
    },
    [user, isClient, isAuthReady, fetchSettings],
  );

  // 初期データ読み込み
  useEffect(() => {
    if (isClient && isAuthReady && user) {
      fetchSettings();
    }
  }, [isClient, isAuthReady, user, fetchSettings]);

  /**
   * Secret Managerの準備状態を設定
   * @param ready 準備完了状態
   */
  const setSecretManagerReady = useCallback((ready: boolean) => {
    setIsSecretManagerReady(ready);
  }, []);

  return {
    apiSections,
    loading,
    isClient,
    isAuthReady,
    isSecretManagerReady,
    isReady,
    isDataLoaded,
    fetchSettings,
    saveSettings,
    updateSettings,
    deleteSettings,
    setSecretManagerReady,
  };
};
