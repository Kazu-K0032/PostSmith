"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import PrePostModal from "@/features/_shared/pre-post-modal/PrePostModal";
import { useAiPattern } from "./useAiPattern";
import PostDateTime from "../_shared/post-date-time/PostDateTime";
import { maxContentWidth } from "../_shared/constants/style.constants";
import {
  frequency_daily,
  frequency_hourly,
} from "../_shared/constants/date.constants";
import {
  aiPatternExamplePrompt,
  aiPatternExampleTitle,
} from "./AiPattern.constants";
import TagInputSection from "@/features/_shared/tag-input-section/TagInputSection";
import AuthSelector from "@/features/_shared/auth-selector/AuthSelector";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";
import useAuth from "@/hooks/auth/useAuth";
import {
  getSelections as getSavedSelections,
  saveSelection as saveSelectionApi,
} from "@/lib/settings/client-settings";
import SetUpScheduledItem from "@/features/_shared/set-up-scheduled-item/SetUpScheduledItem";

export default function AiPattern() {
  const { user } = useAuth();
  const {
    aiPatternConfig,
    previewResult,
    modalOpen,
    setModalOpen,
    loading,
    handleSave,
    handleScheduleSave,
    handleConfirmPost,
    postText,
    handleRequirementsSummaryChange,
    handleRequirementsDetailChange,
    handleScheduleChange,
    generatePreview,
    handleTagsChange,
  } = useAiPattern();

  // 認証タブ選択の状態管理（BOT_AI 文脈）
  const [selectedAuthTabs, setSelectedAuthTabs] = useState<SelectedAuthTab[]>(
    [],
  );
  const prevSelectedRef = useRef<SelectedAuthTab[]>([]);

  type ServerMode = "X" | "AKUMA_AI" | "OPEN_AI";
  const toServerModeRef = useRef<(m: SelectedAuthTab["mode"]) => ServerMode>(
    (mode) =>
      (mode === "X"
        ? "X"
        : mode === "AkumaAi"
          ? "AKUMA_AI"
          : "OPEN_AI") as ServerMode,
  );
  const toClientModeRef = useRef<(m: ServerMode) => SelectedAuthTab["mode"]>(
    (mode) =>
      (mode === "X"
        ? "X"
        : mode === "AKUMA_AI"
          ? "AkumaAi"
          : "OpenAi") as SelectedAuthTab["mode"],
  );

  /**
   * 保存済みの認証タブをロード
   */
  const loadSavedSelections = useCallback(async () => {
    if (!user) return;
    const idToken = await user.getIdToken();
    const res = await getSavedSelections(idToken, "BOT_AI");
    const loaded: SelectedAuthTab[] = res.selections.map((s) => ({
      mode: toClientModeRef.current!(s.mode as ServerMode),
      value: s.apiTabId ?? "",
    }));
    setSelectedAuthTabs(loaded);
    prevSelectedRef.current = loaded;
  }, [user]);

  useEffect(() => {
    if (user) {
      loadSavedSelections();
    } else {
      setSelectedAuthTabs([]);
      prevSelectedRef.current = [];
    }
  }, [user, loadSavedSelections]);

  const handleAuthTabsChange = useCallback(
    async (updated: SelectedAuthTab[]) => {
      setSelectedAuthTabs(updated);
      if (!user) return;
      const idToken = await user.getIdToken();
      const prev = prevSelectedRef.current;
      for (const up of updated) {
        const before = prev.find((p) => p.mode === up.mode)?.value ?? "";
        if (before !== up.value) {
          await saveSelectionApi(idToken, {
            context: "BOT_AI",
            mode: toServerModeRef.current!(up.mode),
            apiTabId: up.value ? up.value : null,
          });
        }
      }
      prevSelectedRef.current = updated;
    },
    [user],
  );

  return (
    <div
      className="space-y-6 p-6"
      style={{ maxWidth: "1024px", margin: "0 auto" }}
    >
      {/* 認証タブ選択 */}
      <div className="mb-4 flex justify-center">
        <AuthSelector
          availableModes={["X", "OpenAi"]}
          selectedTabs={selectedAuthTabs}
          onTabsChange={handleAuthTabsChange}
          useDynamicTabs
        />
      </div>

      {/* AI要件設定 */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>AI要件設定</CardTitle>
          <CardDescription>
            OpenAIのAPIを使用して、AIが投稿する内容を生成します。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-requirements">システムに伝える要件の概要</Label>
            <Textarea
              id="ai-requirements"
              placeholder={aiPatternExampleTitle}
              value={aiPatternConfig.requirementsSummary}
              onChange={(e) => handleRequirementsSummaryChange(e.target.value)}
              className="min-h-[60px] resize-none"
              style={{ maxWidth: "80%" }}
            />
            <Label htmlFor="ai-requirements">システムに伝える要件の詳細</Label>
            <Textarea
              id="ai-requirements"
              placeholder={aiPatternExamplePrompt}
              value={aiPatternConfig.requirementsDetail}
              onChange={(e) => handleRequirementsDetailChange(e.target.value)}
              className="min-h-[60px] resize-none"
              style={{ maxWidth: "80%" }}
            />
          </div>

          <Button
            onClick={generatePreview}
            className="w-full hover:cursor-pointer"
            style={maxContentWidth}
          >
            プレビュー生成
          </Button>
          <Button
            onClick={handleSave}
            className="w-full mt-4 hover:cursor-pointer"
            style={maxContentWidth}
          >
            保存
          </Button>
        </CardContent>
      </Card>

      {/* プレビュー結果 */}
      {previewResult && (
        <Card className="w-full max-w-none">
          <CardHeader>
            <CardTitle>プレビュー結果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm whitespace-pre-line">{previewResult}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* タグ設定欄 */}
      <TagInputSection
        initialTags={aiPatternConfig.tags}
        onTagsChange={handleTagsChange}
      />

      {/* 投稿日時 */}
      <PostDateTime
        patternConfig={aiPatternConfig}
        onScheduleChange={handleScheduleChange}
        onSave={handleScheduleSave}
      />

      {/* 投稿内容確認ボタン */}
      <div className="flex justify-center">
        <Button
          onClick={handleConfirmPost}
          className="w-full hover:cursor-pointer"
          style={{ ...maxContentWidth, margin: "0 auto" }}
          variant="default"
        >
          投稿内容の確認
        </Button>
      </div>

      {/* 投稿確認モーダル */}
      <PrePostModal
        mode="Regular"
        open={modalOpen}
        setOpen={setModalOpen}
        loading={loading}
        setLoading={() => {}}
        postText={postText}
        tags={aiPatternConfig.tags}
        onScheduleRecurring={async () => {
          const { scheduleRecurringPost } = await import("@/lib/api/twitter");
          await scheduleRecurringPost({
            text: postText,
            tags: aiPatternConfig.tags,
            frequency: aiPatternConfig.postSchedule.type,
            time: aiPatternConfig.postSchedule.time,
            dayOfWeek: aiPatternConfig.postSchedule.dayOfWeek,
          });
        }}
        description={
          aiPatternConfig.postSchedule?.type === frequency_hourly
            ? `毎時 ${aiPatternConfig.postSchedule?.time} にAI投稿`
            : aiPatternConfig.postSchedule?.type === frequency_daily
              ? `毎日 ${aiPatternConfig.postSchedule?.time} にAI投稿`
              : `毎週 ${aiPatternConfig.postSchedule?.dayOfWeek} にAI投稿`
        }
      />

      {/* スケジュール一覧 */}
      <SetUpScheduledItem context="BOT_AI" />
    </div>
  );
}
