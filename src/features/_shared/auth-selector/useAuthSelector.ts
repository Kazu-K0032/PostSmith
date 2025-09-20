"use client";

import { useState, useEffect, useCallback } from "react";
import type { SelectProps } from "antd";
import useAuth from "@/hooks/auth/useAuth";
import { getSecretValuesBatch } from "@/lib/secret-manager/client";
import { useTabsContext } from "@/contexts/tabs-provider";
import type { Mode } from "./AuthSelector.type";

export interface AuthCredentials {
  [key: string]: string;
}

export const useAuthSelector = (initialValue: string = "") => {
  const { user } = useAuth();
  const { availableTabs, loading } = useTabsContext();
  const [selectedAuth, setSelectedAuth] = useState<string>(initialValue);
  const [credentials, setCredentials] = useState<AuthCredentials>({});

  // 外部のvalueプロパティが変更された時に内部状態を更新
  useEffect(() => {
    setSelectedAuth(initialValue);
  }, [initialValue]);

  /**
   * 選択したタブの認証情報を取得
   */
  const fetchCredentials = useCallback(
    async (selectedTabs: { mode: Mode; value: string }[]) => {
      if (!user || selectedTabs.length === 0) return {};

      try {
        const idToken = await user.getIdToken();
        const credentialsData: AuthCredentials = {};
        const allSecretKeys: string[] = [];

        // まず全てのシークレットキーを収集
        const secretKeyMap = new Map<
          string,
          { mode: Mode; fieldKey: string }
        >();

        await Promise.all(
          selectedTabs.map(async ({ mode, value: tabId }) => {
            if (!tabId) return;

            try {
              // タブの認証情報を取得
              const response = await fetch(
                `/api/settings/tabs/${tabId}/credentials`,
                {
                  headers: {
                    Authorization: `Bearer ${idToken}`,
                  },
                },
              );

              if (response.ok) {
                const data = await response.json();
                const { credentialFields, credentialFiles } = data.data;

                // 認証フィールドからシークレットキーを収集
                if (credentialFields && Array.isArray(credentialFields)) {
                  for (const field of credentialFields) {
                    if (field.enabled && field.secretId) {
                      allSecretKeys.push(field.secretId);
                      secretKeyMap.set(field.secretId, {
                        mode,
                        fieldKey: field.fieldKey,
                      });
                    }
                  }
                }

                // 認証ファイルからシークレットキーを収集
                if (credentialFiles && Array.isArray(credentialFiles)) {
                  for (const file of credentialFiles) {
                    if (file.secretId) {
                      allSecretKeys.push(file.secretId);
                      secretKeyMap.set(file.secretId, {
                        mode,
                        fieldKey: file.fileKind,
                      });
                    }
                  }
                }
              }
            } catch (error) {
              console.warn(`${mode}の認証情報取得に失敗:`, error);
            }
          }),
        );

        // バッチでシークレット値を取得
        if (allSecretKeys.length > 0) {
          const secretValues = await getSecretValuesBatch(
            idToken,
            user.uid,
            allSecretKeys,
          );

          // 結果をマッピング
          Object.entries(secretValues).forEach(([secretKey, value]) => {
            const mapping = secretKeyMap.get(secretKey);
            if (mapping) {
              credentialsData[`${mapping.mode}_${mapping.fieldKey}`] = value;
            }
          });
        }

        setCredentials(credentialsData);
        return credentialsData;
      } catch (error) {
        console.error("認証情報の取得に失敗:", error);
        return {};
      }
    },
    [user],
  );

  /**
   * 選択された認証タブの値が変更された時のコールバック関数
   * @param newValue 選択された認証タブの値
   */
  const handleChange: SelectProps["onChange"] = (newValue) => {
    const authValue = newValue as string;
    setSelectedAuth(authValue);
  };

  return {
    selectedAuth,
    setSelectedAuth,
    handleChange,
    availableTabs,
    loading,
    fetchCredentials,
    credentials,
  };
};
