"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchJobInfo } from "@/lib/api/akumaAi";
import useAuth from "@/hooks/auth/useAuth";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";
import {
  getSelections as getSavedSelections,
  saveSelection as saveSelectionApi,
} from "@/lib/settings/client-settings";
import {
  getContextSchedule,
  upsertContextSchedule,
} from "@/lib/settings/client-scheduler";
import type { Frequency } from "@/features/bot/_shared/types/frequency.types";
import { getSecretValuesBatch } from "@/lib/secret-manager/client";
import { CONTENT_CONFIG } from "@/constants/global";

type ServerMode = "X" | "AKUMA_AI" | "OPEN_AI";
const toServerMode = (mode: SelectedAuthTab["mode"]): ServerMode =>
  mode === "X" ? "X" : mode === "AkumaAi" ? "AKUMA_AI" : "OPEN_AI";
const toClientMode = (mode: ServerMode): SelectedAuthTab["mode"] =>
  (mode === "X"
    ? "X"
    : mode === "AKUMA_AI"
      ? "AkumaAi"
      : "OpenAi") as SelectedAuthTab["mode"];

export default function useTagSection() {
  const { user } = useAuth();

  // Aniroleリンク（旧AkumaAI）
  const [link, setLink] = useState("");
  // Anirole画像（旧AkumaAI）
  const [imageUrl, setImageUrl] = useState<string>("");
  // ローディング
  const [isLoading, setIsLoading] = useState(false);
  // タグ
  const [tags, setTags] = useState<string[]>([]);
  // テキスト
  const [text] = useState<string>("");
  // 成功時のコールバック
  const [onSuccess] = useState<() => void>(() => {});
  // エラー時のコールバック
  const [onError] = useState<() => void>(() => {});
  // 選択された認証タブ
  const [selectedAuthTabs, setSelectedAuthTabs] = useState<SelectedAuthTab[]>(
    [],
  );
  const prevSelectedRef = useRef<SelectedAuthTab[]>([]);
  const [selectionsLoaded, setSelectionsLoaded] = useState(false);
  // xPosts（AIイラスト）用のスケジュール（PostDateTime と同形）
  const [postSchedule, setPostSchedule] = useState<{
    type: Frequency;
    time: string;
    dayOfWeek?: string;
  } | null>(null);

  // サーバーモードとクライアントモードのマッピング（トップレベル関数を使用）

  // 保存済みの選択をロード
  const loadSavedSelections = useCallback(async () => {
    if (!user) return;
    try {
      setSelectionsLoaded(false);
      const idToken = await user.getIdToken();
      const res = await getSavedSelections(idToken, "X_POSTS");
      const loaded: SelectedAuthTab[] = res.selections.map((s) => ({
        mode: toClientMode(s.mode),
        value: s.apiTabId ?? "",
      }));
      setSelectedAuthTabs(loaded);
      prevSelectedRef.current = loaded;
    } catch (e) {
      console.warn("保存済みの認証タブ読み込みに失敗", e);
    } finally {
      setSelectionsLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSavedSelections();
      // スケジュールのロード
      (async () => {
        try {
          const idToken = await user.getIdToken();
          const res = await getContextSchedule(idToken, "X_POSTS");
          if (res.schedule) {
            setPostSchedule({
              type: res.schedule.frequency as Frequency,
              time: res.schedule.scheduleTime,
              dayOfWeek: res.schedule.scheduleDay ?? undefined,
            });
          }
        } catch {
          // 無視
        }
      })();
    } else {
      setSelectedAuthTabs([]);
      prevSelectedRef.current = [];
      setPostSchedule(null);
    }
  }, [user, loadSavedSelections]);

  // 認証タブ変更ハンドラ（保存込み）
  const handleAuthTabsChange = useCallback(
    async (updated: SelectedAuthTab[]) => {
      setSelectedAuthTabs(updated);

      if (!user) return;
      try {
        const idToken = await user.getIdToken();
        const prev = prevSelectedRef.current;

        // 変更されたモードのみ保存
        for (const up of updated) {
          const before = prev.find((p) => p.mode === up.mode)?.value ?? "";
          if (before !== up.value) {
            const payload = {
              context: "X_POSTS" as const,
              mode: toServerMode(up.mode),
              apiTabId: up.value ? up.value : null,
            };
            await saveSelectionApi(idToken, payload);
          }
        }

        prevSelectedRef.current = updated;
      } catch (e) {
        console.error("認証タブの保存に失敗", e);
      }
    },
    [user],
  );

  // ユーザーIDを取得する関数
  const getUserId = async (): Promise<string | undefined> => {
    if (!user) {
      console.warn("ユーザーが認証されていません");
      return undefined;
    }

    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/auth/user-id", {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        const userId = data.data?.userId;
        return userId;
      } else {
        console.error(
          "ユーザーID取得APIエラー:",
          response.status,
          response.statusText,
        );
        // フォールバック: Firebase UIDを使用
        return user.uid;
      }
    } catch (error) {
      console.error("ユーザーID取得エラー:", error);
      // フォールバック: Firebase UIDを使用
      return user.uid;
    }
  };

  // 選択された認証タブの認証情報を取得
  const getSelectedAuthCredentials = async () => {
    if (!user || selectedAuthTabs.length === 0) return {};

    try {
      const idToken = await user.getIdToken();
      const credentials: Record<string, string> = {};
      const allSecretKeys: string[] = [];
      const secretKeyMap = new Map<
        string,
        { mode: string; fieldKey: string }
      >();

      await Promise.all(
        selectedAuthTabs.map(async ({ mode, value: tabId }) => {
          if (!tabId) return;

          try {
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
            credentials[`${mapping.mode}_${mapping.fieldKey}`] = value;
          }
        });
      }

      return credentials;
    } catch (error) {
      console.error("認証情報の取得に失敗:", error);
      return {};
    }
  };

  // タグ情報を取得
  const handleFetchTags = async () => {
    if (!link.trim()) return;

    setIsLoading(true);
    try {
      // ユーザーIDを取得
      const userId = await getUserId();

      // 認証情報が必要な場合のみ取得（最適化）
      if (selectedAuthTabs.length > 0) {
        await getSelectedAuthCredentials();
      }

      const response = await fetchJobInfo(link, userId);
      const { description, imageUrl } = response.data;

      // descriptionが存在し、空文字列でないことを確認
      if (
        !description ||
        typeof description !== "string" ||
        description.trim() === ""
      ) {
        console.warn("⚠️ descriptionが空または無効です:", description);
        setTags([]);
        setImageUrl(imageUrl || "");
        return;
      }

      const tagArr = description
        .split("、")
        .map((tag: string) => tag.trim())
        .filter(Boolean);

      setTags(tagArr);
      setImageUrl(imageUrl);
    } catch (error) {
      console.error("❌ タグ取得エラー:", error);

      let errorMessage = "不明なエラー";
      if (error instanceof Error) {
        if (error.message.includes("認証ファイル")) {
          errorMessage = `認証ファイルが見つかりません。${CONTENT_CONFIG.SETTINGS.name}画面から認証情報を保存してください。`;
        } else if (
          error.message.includes("Playwright") ||
          error.message.includes("headless_shell")
        ) {
          errorMessage =
            "ブラウザの初期化に失敗しました。Playwrightのブラウザを再インストールしてください。";
        } else if (error.message.includes("HTTP error")) {
          errorMessage =
            "AkumaAIページにアクセスできませんでした。URLを確認してください。";
        } else if (error.message.includes("取得に失敗しました")) {
          errorMessage =
            "サーバー側でエラーが発生しました。しばらく待ってから再試行してください。";
        } else {
          errorMessage = error.message;
        }
      }

      alert(`タグ取得エラー: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    link,
    setLink,
    imageUrl,
    isLoading,
    tags,
    handleFetchTags,
    text,
    onSuccess,
    onError,
    selectedAuthTabs,
    setSelectedAuthTabs,
    handleAuthTabsChange,
    selectionsLoaded,
    // xPosts で使いたい場合のスケジュール
    postSchedule,
    setPostSchedule,
    // 保存ユーティリティ（必要箇所から呼ぶ）
    saveSchedule: async (schedule: {
      type: Frequency;
      time: string;
      dayOfWeek?: string;
    }) => {
      if (!user) return;
      const idToken = await user.getIdToken();
      await upsertContextSchedule(idToken, {
        context: "X_POSTS",
        frequency: schedule.type,
        time: schedule.time,
        dayOfWeek: schedule.dayOfWeek,
      });
      setPostSchedule(schedule);
    },
  };
}
