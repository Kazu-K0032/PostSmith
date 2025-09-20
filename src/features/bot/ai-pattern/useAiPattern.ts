"use client";

import { useCallback, useEffect, useState } from "react";
import { message } from "antd";
import type { Frequency } from "../_shared/types/frequency.types";
import {
  frequency_daily,
  time_default,
} from "../_shared/constants/date.constants";
import type { AiPatternConfig } from "./AiPattern.types";
import {
  mockRequirementsSummary,
  mockRequirementsDetail,
  mockPostText,
} from "./AiPattern.mock";
import { fetchOpenAi } from "@/lib/openAi/client";
import useAuth from "@/hooks/auth/useAuth";

import { getSelections as getSavedSelections } from "@/lib/settings/client-settings";
import { OPENAI_MODELS } from "@/constants/openai.constants";
import {
  getAiPatternSetting,
  upsertAiPatternSetting,
} from "@/lib/settings/client-settings";
import {
  getContextSchedule,
  upsertContextSchedule,
} from "@/lib/settings/client-scheduler";
import { getSecretValuesBatch } from "@/lib/secret-manager/client";

export const useAiPattern = () => {
  const { user } = useAuth();
  // AI要件設定
  const [aiPatternConfig, setAiPatternConfig] = useState<AiPatternConfig>({
    requirementsSummary: mockRequirementsSummary,
    requirementsDetail: mockRequirementsDetail,
    postSchedule: {
      type: frequency_daily,
      time: time_default,
    },
    tags: [],
  });
  // プレビュー結果
  const [previewResult, setPreviewResult] = useState<string>("");
  // モーダル表示
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  // ローディング
  const [loading] = useState<boolean>(false);
  // 投稿テキスト
  const [postText, setPostText] = useState<string>(mockPostText);

  /**
   * 要件概要設定ハンドラ
   * @param requirements AIに伝える要件
   */
  const handleRequirementsSummaryChange = (requirementsSummary: string) => {
    setAiPatternConfig((prev) => ({
      ...prev,
      requirementsSummary,
    }));
  };

  /**
   * 要件詳細設定ハンドラ
   * @param requirements AIに伝える要件
   */
  const handleRequirementsDetailChange = (requirementsDetail: string) => {
    setAiPatternConfig((prev) => ({
      ...prev,
      requirementsDetail,
    }));
  };

  /**
   * プレビュー生成
   */
  const getOpenAiApiKey = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    const idToken = await user.getIdToken();
    const res = await getSavedSelections(idToken, "BOT_AI");
    const openAiTabId = res.selections.find(
      (s) => s.mode === "OPEN_AI",
    )?.apiTabId;

    if (!openAiTabId) return null;

    // タブの資格情報エンドポイントからフィールド群を取得し、SecretManagerから値を取る
    const resp = await fetch(`/api/settings/tabs/${openAiTabId}/credentials`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const { credentialFields } = data.data || {};

    if (!Array.isArray(credentialFields)) return null;

    // APIキーフィールドを収集
    const apiKeyFields = credentialFields.filter(
      (field) =>
        field.enabled &&
        field.secretId &&
        field.fieldKey.toLowerCase().includes("api"),
    );

    if (apiKeyFields.length === 0) return null;

    // シークレットキーを収集
    const secretKeys = apiKeyFields.map((field) => field.secretId);

    // バッチでシークレット値を取得（auth-selectorと同じ方法）
    const secretValues: Record<string, string> = await getSecretValuesBatch(
      idToken,
      user.uid,
      secretKeys,
    );

    // 最初に見つかったAPIキーを返す
    for (const [, value] of Object.entries(secretValues)) {
      if (value && value.trim()) {
        return value;
      }
    }
    return null;
  }, [user]);

  const generatePreview = async () => {
    const { requirementsSummary, requirementsDetail } = aiPatternConfig;
    if (requirementsSummary.trim() && requirementsDetail.trim()) {
      const apiKey = await getOpenAiApiKey();
      if (!apiKey) throw new Error("OpenAI API認証に失敗しました。");
      // AI要件に基づいてプレビューを生成
      const result = await fetchOpenAi(
        requirementsSummary,
        requirementsDetail,
        OPENAI_MODELS.GPT_4_O,
        350,
        1000,
        0.7,
        apiKey,
      );
      setPreviewResult(result);
      setPostText(result);
    } else {
      setPreviewResult("AIに伝える要件を設定してください。");
      setPostText(mockPostText);
    }
  };

  /**
   * 保存処理
   */
  const handleSave = async () => {
    try {
      const idToken = await user?.getIdToken();
      if (!idToken) throw new Error("ログインが必要です");
      // AI要件設定の保存
      await upsertAiPatternSetting(idToken, {
        requirementsSummary: aiPatternConfig.requirementsSummary,
        requirementsDetail: aiPatternConfig.requirementsDetail,
        tags: aiPatternConfig.tags,
      });
      await upsertContextSchedule(idToken, {
        context: "BOT_AI",
        frequency: aiPatternConfig.postSchedule.type,
        time: aiPatternConfig.postSchedule.time,
        dayOfWeek: aiPatternConfig.postSchedule.dayOfWeek,
      });
      message.success("AI設定が保存されました！");
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : "保存に失敗しました";
      message.error(errMsg);
    }
  };

  /**
   * 投稿日時保存処理
   */
  const handleScheduleSave = async () => {
    try {
      const { postSchedule } = aiPatternConfig;

      // 認証済みユーザーが必要
      const idToken = await user?.getIdToken();
      if (!idToken) throw new Error("ログインが必要です");

      await upsertContextSchedule(idToken, {
        context: "BOT_AI",
        frequency: postSchedule.type,
        time: postSchedule.time,
        dayOfWeek: postSchedule.dayOfWeek,
      });

      message.success("AI投稿日時が保存されました！");
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : "保存に失敗しました";
      message.error(errMsg);
    }
  };

  // 初期ロード時に保存済みスケジュールを読み込む
  useEffect(() => {
    (async () => {
      try {
        const idToken = await user?.getIdToken();
        if (!idToken) return;
        // AI要件設定のロード
        const ai = (await getAiPatternSetting(idToken)) as {
          setting?: {
            requirementsSummary?: string;
            requirementsDetail?: string;
            tags?: string[];
          };
        };
        if (ai?.setting) {
          const setting = ai.setting;
          setAiPatternConfig((prev) => ({
            ...prev,
            requirementsSummary:
              setting.requirementsSummary ?? prev.requirementsSummary,
            requirementsDetail:
              setting.requirementsDetail ?? prev.requirementsDetail,
            tags: Array.isArray(setting.tags) ? setting.tags : prev.tags,
          }));
        }
        const res = await getContextSchedule(idToken, "BOT_AI");
        const s = res.schedule;
        if (!s) return;
        setAiPatternConfig((prev) => ({
          ...prev,
          postSchedule: {
            type: s.frequency as Frequency,
            time: s.scheduleTime,
            dayOfWeek: s.scheduleDay ?? undefined,
          },
        }));
      } catch {
        // 失敗時は無視（初期値のまま）
      }
    })();
  }, [user]);

  /**
   * 投稿内容確認処理
   */
  const handleConfirmPost = () => {
    // 要件欄のバリデーション
    if (!aiPatternConfig.requirementsSummary.trim()) {
      message.error("AIに伝える要件を設定してください");
      return;
    }

    setModalOpen(true);
  };

  /**
   * 投稿テキストを生成
   */
  const generatePostText = () => {
    if (aiPatternConfig.requirementsSummary.trim()) {
      return `AI要件: ${aiPatternConfig.requirementsSummary}`;
    }
    return "AI要件を設定してください。";
  };

  /**
   * 投稿スケジュール変更
   * @param type 投稿頻度タイプ
   * @param time 投稿時刻
   * @param dayOfWeek 曜日（毎週の場合）
   */
  const handleScheduleChange = (
    type: Frequency,
    time: string,
    dayOfWeek?: string,
  ) => {
    setAiPatternConfig((prev) => ({
      ...prev,
      postSchedule: {
        type,
        time,
        dayOfWeek,
      },
    }));
  };

  /**
   * タグ変更
   * @param tags タグ
   */
  const handleTagsChange = (tags: string[]) => {
    setAiPatternConfig((prev) => ({
      ...prev,
      tags,
    }));
  };

  return {
    aiPatternConfig,
    setAiPatternConfig,
    previewResult,
    modalOpen,
    setModalOpen,
    loading,
    handleSave,
    handleScheduleSave,
    handleConfirmPost,
    generatePostText,
    handleRequirementsSummaryChange,
    handleRequirementsDetailChange,
    handleScheduleChange,
    generatePreview,
    postText,
    setPostText,
    handleTagsChange,
  };
};
