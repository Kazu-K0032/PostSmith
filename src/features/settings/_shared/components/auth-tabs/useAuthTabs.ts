import { useState, useCallback, useEffect, useRef } from "react";
import { message } from "antd";
import useAuth from "@/hooks/auth/useAuth";
import {
  getTabs,
  createTab,
  updateTab,
  deleteTab,
} from "@/lib/settings/client-settings";
import { CredentialField } from "@/types/settings.types";
import { useSettings } from "../../../useSettings";
import { saveSecretValue } from "@/lib/secret-manager/client";
import {
  DEFAULT_TAB_NAME,
  MAX_TAB_COUNT,
} from "../../constants/providers.constants";
import type { AuthTab } from "../../types/common.types";
import { handleApiError } from "../../utils/errorHandler.utils";

// タブDTOの型（APIレスポンスの形）
type TabDto = {
  id: string;
  label: string;
  color?: string;
  credentialFields: Array<{
    fieldKey: string;
    secretId: string;
    enabled?: boolean;
  }>;
};

// レスポンスが { data: ... } の場合と生データの場合の両方を扱う簡易アンラップ
const unwrap = <T>(res: unknown): T => {
  const r = res as unknown as { data?: unknown };
  return r && typeof r === "object" && "data" in r && r.data
    ? (r.data as T)
    : (res as T);
};

export const useAuthTabs = (provider: string) => {
  const { user } = useAuth();
  const { updateSettings, isClient, isAuthReady, setSecretManagerReady } =
    useSettings();
  const [authTabs, setAuthTabs] = useState<AuthTab[]>([]);
  const [activeAuthTabId, setActiveAuthTabId] = useState("");
  const [tabsLoading, setTabsLoading] = useState(false);
  const [secretManagerLoading, setSecretManagerLoading] = useState(false);
  const [enableProcessing, setEnableProcessing] = useState(false);
  const [enableProcessingField, setEnableProcessingField] = useState<
    string | null
  >(null);
  const [isDataReady, setIsDataReady] = useState(false);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdatesRef = useRef<Set<string>>(new Set());

  // 認証が完了したらSecret Managerの準備状態を設定
  useEffect(() => {
    if (isAuthReady && isClient) {
      setSecretManagerReady(true);
    }
  }, [isAuthReady, isClient, setSecretManagerReady]);

  // タブデータを読み込み
  const fetchTabs = useCallback(async () => {
    if (!isClient || !user || !isAuthReady) {
      return;
    }

    try {
      setTabsLoading(true);
      setSecretManagerLoading(true);
      setIsDataReady(false);
      const idToken = await user.getIdToken();
      const response = await getTabs(idToken, provider);

      // BaseController経由のレスポンス形式に対応
      const data = unwrap<{ tabs?: TabDto[] }>(response);
      const { tabs } = data;

      if (!tabs || !Array.isArray(tabs)) {
        setAuthTabs([]);
        setSecretManagerLoading(false);
        setIsDataReady(true);
        return;
      }

      const authTabsData: AuthTab[] = await Promise.all(
        tabs.map(async (tab: TabDto) => {
          const settings: { [key: string]: string } = {};
          const enabled: { [key: string]: boolean } = {};
          const secretIds: { [key: string]: string } = {};

          // 認証フィールドから設定値を構築
          for (const field of tab.credentialFields) {
            // secretIdを保存
            secretIds[field.fieldKey] = field.secretId || "";

            // 有効化状態を設定（データベースの値を使用）
            enabled[field.fieldKey] = field.enabled ?? false;
            // バックエンドから取得した値を使用（field.valueが存在する場合）
            if (
              field.enabled &&
              (field as unknown as { value: string }).value
            ) {
              settings[field.fieldKey] = (
                field as unknown as { value: string }
              ).value;
            } else {
              settings[field.fieldKey] = "";
            }
          }

          return {
            id: tab.id,
            name: tab.label,
            color: tab.color,
            isEditing: false,
            settings,
            enabled,
            secretIds,
          };
        }),
      );

      setAuthTabs(authTabsData);

      // タブが0個の場合はデフォルトタブを作成
      if (authTabsData.length === 0) {
        const idToken = await user.getIdToken();
        const response = await createTab(idToken, {
          provider,
          label: DEFAULT_TAB_NAME,
        });

        // BaseController経由のレスポンス形式に対応
        const data = unwrap<{ tab: TabDto }>(response);
        const { tab } = data;

        const newAuthTab: AuthTab = {
          id: tab.id,
          name: tab.label,
          color: tab.color,
          isEditing: false,
          settings: {},
          enabled: {},
          secretIds: {},
        };

        setAuthTabs([newAuthTab]);
        setActiveAuthTabId(tab.id);
      }
    } catch (error) {
      handleApiError(error, "タブ取得");
    } finally {
      setTabsLoading(false);
      setSecretManagerLoading(false);
      setIsDataReady(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClient, user, provider, isAuthReady, updateSettings]);

  useEffect(() => {
    if (isClient && user && isAuthReady) {
      fetchTabs();
    }
  }, [isClient, user, isAuthReady, fetchTabs]);

  // コンポーネントのアンマウント時にタイマーをクリア
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // アクティブタブの初期設定
  useEffect(() => {
    if (authTabs.length > 0 && !activeAuthTabId) {
      setActiveAuthTabId(authTabs[0].id);
    }
  }, [authTabs, activeAuthTabId]);

  // タブを追加
  const addAuthTab = useCallback(async () => {
    if (!isClient || !user || !isAuthReady) return;

    // 最大3つまで制限
    if (authTabs.length >= MAX_TAB_COUNT) {
      message.warning(`タブは最大${MAX_TAB_COUNT}つまで作成できます`);
      return;
    }

    // 既存のタブ名をチェックしてユニークな名前を生成
    const existingNames = authTabs.map((tab) => tab.name);
    let newTabName = `タブ ${authTabs.length + 1}`;
    let counter = 1;

    while (existingNames.includes(newTabName)) {
      counter++;
      newTabName = `タブ ${authTabs.length + counter}`;
    }

    try {
      const idToken = await user.getIdToken();
      const response = await createTab(idToken, {
        provider,
        label: newTabName,
      });

      // BaseController経由のレスポンス形式に対応
      const data = unwrap<{ tab: TabDto }>(response);
      const { tab } = data;

      if (!tab) {
        throw new Error("タブの作成に失敗しました");
      }

      // 新しいタブを追加
      const newAuthTab: AuthTab = {
        id: tab.id,
        name: tab.label,
        color: tab.color,
        isEditing: false,
        settings: {},
        enabled: {},
        secretIds: {},
      };

      setAuthTabs((prev) => [...prev, newAuthTab]);
      setActiveAuthTabId(tab.id);
      message.success("タブを追加しました");
    } catch (error) {
      handleApiError(error, "タブ追加");
    }
  }, [isClient, user, authTabs, provider, isAuthReady]);

  // タブを削除
  const removeAuthTab = useCallback(
    async (tabId: string) => {
      if (!isClient || !user || !isAuthReady) return;

      try {
        const idToken = await user.getIdToken();
        await deleteTab(idToken, tabId);

        setAuthTabs((prev) => {
          const newTabs = prev.filter((tab) => tab.id !== tabId);
          return newTabs;
        });

        // 削除されたタブがアクティブだった場合、最初のタブをアクティブにする
        if (activeAuthTabId === tabId) {
          setAuthTabs((prev) => {
            if (prev.length > 0) {
              setActiveAuthTabId(prev[0].id);
            }
            return prev;
          });
        }

        message.success("タブを削除しました");
      } catch (error) {
        handleApiError(error, "タブ削除");
      }
    },
    [isClient, user, activeAuthTabId, isAuthReady],
  );

  // タブの色を更新
  const updateTabColor = useCallback(
    async (tabId: string, color: string) => {
      if (!isClient || !user || !isAuthReady) return;

      try {
        const idToken = await user.getIdToken();
        await updateTab(idToken, {
          tabId,
          color,
        });

        setAuthTabs((prev) =>
          prev.map((tab) => (tab.id === tabId ? { ...tab, color } : tab)),
        );
      } catch (error) {
        handleApiError(error, "タブ色更新");
      }
    },
    [isClient, user, isAuthReady],
  );

  // 設定値を更新
  const updateSetting = useCallback(
    async (tabId: string, fieldKey: string, value: string) => {
      if (!isClient || !user || !isAuthReady) {
        return;
      }

      // 既存のタブを取得
      const existingTab = authTabs.find((tab) => tab.id === tabId);
      if (!existingTab) {
        return;
      }

      // 既存の値と新しい値が同じ場合は保存しない
      if (existingTab.settings[fieldKey] === value) {
        return;
      }

      // 即座にローカル状態を更新（UIに即座に反映）
      setAuthTabs((prev) =>
        prev.map((tab) =>
          tab.id === tabId
            ? {
                ...tab,
                settings: {
                  ...tab.settings,
                  [fieldKey]: value,
                },
              }
            : tab,
        ),
      );

      // 更新を遅延させるためのタイマーを設定
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      // 既に更新中の場合は待機
      if (pendingUpdatesRef.current.has(`${tabId}-${fieldKey}`)) {
        return;
      }

      // 更新中フラグを設定
      pendingUpdatesRef.current.add(`${tabId}-${fieldKey}`);

      updateTimeoutRef.current = setTimeout(async () => {
        try {
          // Secret Managerに保存
          if (value && value.trim() !== "") {
            const userId = user.uid;
            const secretKey = existingTab.secretIds[fieldKey] || fieldKey;
            // 認証トークンを強制更新（有効期限切れ対策）
            const idToken = await user.getIdToken(true);
            const saveResult = await saveSecretValue(
              idToken,
              userId,
              secretKey,
              value,
            );
            if (!saveResult) {
              console.warn("Secret Managerへの保存に失敗:", {
                fieldKey,
                secretKey,
              });
            }
          }

          const credentialFields: CredentialField[] = [
            {
              fieldKey,
              secretId: existingTab.secretIds[fieldKey] || "",
              isSecret: true,
              enabled: existingTab.enabled[fieldKey] || false,
              value,
            },
          ];
          await updateSettings(tabId, credentialFields);
        } catch (error) {
          handleApiError(error, "設定更新");
        } finally {
          pendingUpdatesRef.current.delete(`${tabId}-${fieldKey}`);
        }
      }, 500);
    },
    [isClient, user, authTabs, updateSettings, isAuthReady],
  );

  // 有効化状態を更新
  const updateEnabled = useCallback(
    async (tabId: string, fieldKey: string, enabled: boolean) => {
      if (!isClient || !user || !isAuthReady) return;

      // 既存のタブを取得
      const existingTab = authTabs.find((tab) => tab.id === tabId);
      if (!existingTab) return;

      // 既存の値と新しい値が同じ場合は保存しない
      if (existingTab.enabled[fieldKey] === enabled) {
        return;
      }

      // 処理中、ローディング状態を設定
      setEnableProcessing(true);
      setEnableProcessingField(fieldKey);

      try {
        if (enabled) {
          const userId = user.uid;
          const secretKey = existingTab.secretIds[fieldKey];
          const value = existingTab.settings[fieldKey] || "";

          if (value && value.trim() !== "" && secretKey) {
            // 認証トークンを強制更新（有効期限切れ対策）
            const idToken = await user.getIdToken(true);
            const saveResult = await saveSecretValue(
              idToken,
              userId,
              secretKey,
              value,
            );
            if (!saveResult) {
              console.warn("有効化時のSecret Manager保存に失敗:", {
                fieldKey,
                secretKey,
              });
            }
          }
        }

        const credentialFields: CredentialField[] = [
          {
            fieldKey,
            secretId: existingTab.secretIds[fieldKey] || "",
            isSecret: true,
            enabled,
            value: existingTab.settings[fieldKey] || "",
          },
        ];

        await updateSettings(tabId, credentialFields);

        // ローカル状態を更新
        setAuthTabs((prev) =>
          prev.map((tab) =>
            tab.id === tabId
              ? {
                  ...tab,
                  enabled: {
                    ...tab.enabled,
                    [fieldKey]: enabled,
                  },
                }
              : tab,
          ),
        );

        // 有効化処理が完了した場合のみ、成功メッセージを表示
        if (enabled) {
          message.success(
            `${fieldKey}の有効化が完了しました。認証情報がSecret Managerに保存されました。`,
          );
        }
      } catch (error) {
        handleApiError(error, "有効化状態更新");
        // エラーの場合、有効化状態を元に戻す
        if (enabled) {
          setAuthTabs((prev) =>
            prev.map((tab) =>
              tab.id === tabId
                ? {
                    ...tab,
                    enabled: {
                      ...tab.enabled,
                      [fieldKey]: false,
                    },
                  }
                : tab,
            ),
          );
        }
      } finally {
        // 処理のローディング状態をクリア
        setEnableProcessing(false);
        setEnableProcessingField(null);
      }
    },
    [isClient, user, authTabs, updateSettings, isAuthReady],
  );

  /**
   * inputに表示する値を取得
   */
  const getActiveTabSettings = useCallback(() => {
    const activeTab = authTabs.find((tab) => tab.id === activeAuthTabId);
    const settings = activeTab?.settings || {};
    return settings;
  }, [authTabs, activeAuthTabId]);

  // アクティブタブの有効化状態を取得
  const getActiveTabEnabled = useCallback(() => {
    const activeTab = authTabs.find((tab) => tab.id === activeAuthTabId);
    const enabled = activeTab?.enabled || {};
    return enabled;
  }, [authTabs, activeAuthTabId]);

  // タブ名の編集開始
  const startEditingTab = useCallback((tabId: string) => {
    setAuthTabs((prev) =>
      prev.map((tab) => (tab.id === tabId ? { ...tab, isEditing: true } : tab)),
    );
  }, []);

  // タブ名の編集完了
  const finishEditingTab = useCallback(
    async (tabId: string, newName: string) => {
      if (!isClient || !user) return;

      // 既存のタブを取得
      const existingTab = authTabs.find((tab) => tab.id === tabId);
      if (!existingTab) return;

      // タブ名が空の場合は既存の値にリセット
      const finalName = newName.trim() || existingTab.name;

      // 既存の値と新しい値が同じ場合は保存しない
      if (existingTab.name === finalName) {
        setAuthTabs((prev) =>
          prev.map((tab) =>
            tab.id === tabId ? { ...tab, isEditing: false } : tab,
          ),
        );
        return;
      }

      // 他のタブとの重複チェック
      const otherTabs = authTabs.filter((tab) => tab.id !== tabId);
      const existingNames = otherTabs.map((tab) => tab.name);

      if (existingNames.includes(finalName)) {
        message.error("同じ名前のタブが既に存在します");
        setAuthTabs((prev) =>
          prev.map((tab) =>
            tab.id === tabId ? { ...tab, isEditing: false } : tab,
          ),
        );
        return;
      }

      try {
        const idToken = await user.getIdToken();
        await updateTab(idToken, {
          tabId,
          label: finalName,
        });

        setAuthTabs((prev) =>
          prev.map((tab) =>
            tab.id === tabId
              ? { ...tab, name: finalName, isEditing: false }
              : { ...tab, isEditing: false },
          ),
        );

        message.success("タブ名を更新しました");
      } catch (error) {
        handleApiError(error, "タブ名更新");
      }
    },
    [isClient, user, authTabs],
  );

  // タブに値があるかチェック
  const hasTabValues = useCallback(
    (tabId: string) => {
      const tab = authTabs.find((t) => t.id === tabId);
      if (!tab) return false;
      return Object.values(tab.settings).some(
        (value) => value && value.trim() !== "",
      );
    },
    [authTabs],
  );

  return {
    authTabs,
    activeAuthTabId,
    loading: tabsLoading,
    isClient,
    addAuthTab,
    removeAuthTab,
    updateTabColor,
    updateSetting,
    updateEnabled,
    getActiveTabSettings,
    getActiveTabEnabled,
    startEditingTab,
    finishEditingTab,
    hasTabValues,
    setActiveAuthTabId,
    secretManagerLoading,
    enableProcessing,
    enableProcessingField,
    isDataReady,
    tabsLoading,
  };
};
