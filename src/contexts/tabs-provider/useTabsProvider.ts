import { useState, useEffect, useCallback } from "react";
import { getAllTabs } from "@/lib/settings/client-settings";
import useAuth from "@/hooks/auth/useAuth";
import type {
  Mode,
  AuthOption,
} from "@/features/_shared/auth-selector/AuthSelector.type";
import { INITIAL_TABS_STATE, PROVIDER_MAPPING } from "./TabsProvider.constants";
import type { TabsProviderType } from "./TabsProvider.types";

export const useTabsProvider = (): TabsProviderType => {
  const { user } = useAuth();
  const [availableTabs, setAvailableTabs] =
    useState<Record<Mode, AuthOption[]>>(INITIAL_TABS_STATE);
  const [loading, setLoading] = useState(false);
  const [tabsFetched, setTabsFetched] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const fetchTabs = useCallback(async () => {
    if (!user || tabsFetched || isFetching) {
      return;
    }

    try {
      setIsFetching(true);
      setLoading(true);
      const idToken = await user.getIdToken();

      // 全プロバイダーのタブを一括取得
      const response = await getAllTabs(idToken);
      const tabsData: Record<Mode, AuthOption[]> = INITIAL_TABS_STATE;

      // レスポンスデータを処理
      if (
        response &&
        typeof response === "object" &&
        Object.keys(response).length > 0
      ) {
        // プロバイダーごとのタブデータを処理
        Object.entries(response).forEach(([provider, tabs]) => {
          const mode = PROVIDER_MAPPING[provider];

          if (mode && tabs && Array.isArray(tabs)) {
            const mappedTabs = tabs.map((tab: unknown) => {
              const tabData = tab as {
                id: string;
                label: string;
                credentialFields?: Array<{
                  fieldKey: string;
                  value?: string;
                  isSecret: boolean;
                }>;
                isActive?: boolean;
              };

              // credentialFieldsの情報を含める
              const hasCredentials =
                tabData.credentialFields && tabData.credentialFields.length > 0;
              const credentialInfo = hasCredentials
                ? ` (${tabData.credentialFields?.length || 0}個の認証情報)`
                : "";

              return {
                label: tabData.label,
                value: tabData.id,
                description: `${mode}の設定タブ: ${tabData.label || ""}${credentialInfo}`,
                credentialFields: tabData.credentialFields || [],
                isActive: tabData.isActive || false,
              };
            });
            tabsData[mode] = mappedTabs;
          }
        });
      }
      setAvailableTabs(tabsData);
      setTabsFetched(true);
    } catch (error) {
      console.error("タブ情報の取得に失敗:", error);
      setTabsFetched(true);
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  }, [user, tabsFetched, isFetching]);

  const refetchTabs = useCallback(async () => {
    setTabsFetched(false);
    setIsFetching(false);
    setAvailableTabs(INITIAL_TABS_STATE);
    await fetchTabs();
  }, [fetchTabs]);

  // ユーザーが認証された時にタブ情報を取得（一度だけ実行）
  useEffect(() => {
    if (user && !tabsFetched && !isFetching) {
      fetchTabs();
    }
  }, [user, tabsFetched, isFetching, fetchTabs]);

  // ユーザーがログアウトした時に状態をリセット
  useEffect(() => {
    if (!user) {
      setAvailableTabs(INITIAL_TABS_STATE);
      setTabsFetched(false);
      setIsFetching(false);
    }
  }, [user]);

  return {
    availableTabs,
    loading,
    tabsFetched,
    refetchTabs,
  };
};
