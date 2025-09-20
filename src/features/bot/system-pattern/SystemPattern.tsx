"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PrePostModal from "@/features/_shared/pre-post-modal/PrePostModal";
import { scheduleRecurringPost } from "@/lib/api/twitter";
import { useSystemPattern } from "./useSystemPattern";
import OrderPattern from "./order-pattern/OrderPattern";
import PostDateTime from "../_shared/post-date-time/PostDateTime";
import { maxContentWidth } from "../_shared/constants/style.constants";
import {
  frequency_daily,
  frequency_hourly,
} from "../_shared/constants/date.constants";
import { availablePatternTypes } from "./SystemPattern.constants";
import type { PatternType } from "./SystemPattern.types";
import CustomPattern from "./custom-pattern/CustomPattern";
import AuthSelector from "@/features/_shared/auth-selector/AuthSelector";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";
import useAuth from "@/hooks/auth/useAuth";
import {
  getSelections as getSavedSelections,
  saveSelection as saveSelectionApi,
} from "@/lib/settings/client-settings";

export default function SystemPattern() {
  const { user } = useAuth();
  const {
    patternConfig,
    previewResult,
    shuffledWords,
    modalOpen,
    setModalOpen,
    loading,
    handleSave,
    handleScheduleSave,
    handleConfirmPost,
    generatePostText,
    handleAddWordInput,
    handleWordChange,
    handleScheduleChange,
    handlePatternTypeChange,
    generatePreview,
  } = useSystemPattern();

  // 認証タブ選択の状態管理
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

  const loadSavedSelections = useCallback(async () => {
    if (!user) return;
    const idToken = await user.getIdToken();
    const res = await getSavedSelections(idToken, "BOT_SYSTEM");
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
            context: "BOT_SYSTEM",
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
          availableModes={["X"]}
          selectedTabs={selectedAuthTabs}
          onTabsChange={handleAuthTabsChange}
          useDynamicTabs
        />
      </div>

      {/* パターンタイプ選択 */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>パターンタイプ選択</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>パターンタイプ</Label>
            <select
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={maxContentWidth}
              value={patternConfig.type}
              onChange={(e) =>
                handlePatternTypeChange(e.target.value as PatternType)
              }
            >
              {availablePatternTypes.map((patternType) => (
                <option key={patternType.value} value={patternType.value}>
                  {patternType.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* パターンタイプに応じたコンポーネント表示 */}
      {patternConfig.type === "並び替え" && (
        <OrderPattern
          patternConfig={patternConfig}
          onWordChange={handleWordChange}
          onAddWordInput={handleAddWordInput}
          onGeneratePreview={generatePreview}
          onSave={handleSave}
          previewResult={previewResult}
          shuffledWords={shuffledWords}
        />
      )}

      {patternConfig.type === "カスタム" && (
        <CustomPattern handleSave={handleSave} />
      )}

      {/* 投稿日時 */}
      <PostDateTime
        patternConfig={patternConfig}
        onScheduleChange={handleScheduleChange}
        onSave={handleScheduleSave}
      />

      {/* 投稿内容確認ボタン */}
      <div className="flex justify-center">
        <Button
          onClick={handleConfirmPost}
          className="w-full hover:cursor-pointer"
          style={{
            ...maxContentWidth,
            margin: "0 auto",
          }}
          variant="default"
        >
          投稿内容の確認
        </Button>
      </div>
      <PrePostModal
        mode="Regular"
        open={modalOpen}
        setOpen={setModalOpen}
        loading={loading}
        setLoading={() => {}}
        postText={generatePostText()}
        onScheduleRecurring={async () => {
          await scheduleRecurringPost({
            text: generatePostText(),
            tags: [],
            frequency: patternConfig.postSchedule.type,
            time: patternConfig.postSchedule.time,
            dayOfWeek: patternConfig.postSchedule.dayOfWeek,
          });
        }}
        description={
          patternConfig.postSchedule?.type === frequency_hourly
            ? `毎時 ${patternConfig.postSchedule?.time} に投稿`
            : patternConfig.postSchedule?.type === frequency_daily
              ? `毎日 ${patternConfig.postSchedule?.time} に投稿`
              : `毎週 ${patternConfig.postSchedule?.dayOfWeek} に投稿`
        }
      />
    </div>
  );
}
