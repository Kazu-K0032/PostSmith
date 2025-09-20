import { useEffect, useState } from "react";
import { message } from "antd";
import type { Frequency } from "../_shared/types/frequency.types";
import {
  frequency_daily,
  time_default,
} from "../_shared/constants/date.constants";
import type { PatternConfig, PatternType } from "./SystemPattern.types";
import { defaultOrderType } from "./SystemPattern.constants";
import {
  getContextSchedule,
  upsertContextSchedule,
} from "@/lib/settings/client-scheduler";
import useAuth from "@/hooks/auth/useAuth";
import {
  getSystemPatternSetting,
  upsertSystemPatternSetting,
} from "@/lib/settings/client-settings";

export const useSystemPattern = () => {
  const { user } = useAuth();
  const [patternConfig, setPatternConfig] = useState<PatternConfig>({
    type: defaultOrderType,
    words: [""],
    postSchedule: {
      type: frequency_daily,
      time: time_default,
    },
  });
  const [previewResult, setPreviewResult] = useState<string>("");
  const [shuffledWords, setShuffledWords] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [loading] = useState<boolean>(false);
  const [selectedAuth, setSelectedAuth] = useState<string>("");
  /**
   * パターンタイプ変更
   * @param type 選択されたパターンタイプ
   */
  const handlePatternTypeChange = (type: PatternType) => {
    setPatternConfig((prev) => ({
      ...prev,
      type,
    }));
  };

  /**
   * 保存処理
   */
  const handleSave = () => {
    (async () => {
      try {
        const idToken = await user?.getIdToken();
        if (!idToken) throw new Error("ログインが必要です");
        await upsertSystemPatternSetting(idToken, {
          patternType: patternConfig.type,
          words: patternConfig.words,
        });
        await upsertContextSchedule(idToken, {
          context: "BOT_SYSTEM",
          frequency: patternConfig.postSchedule.type,
          time: patternConfig.postSchedule.time,
          dayOfWeek: patternConfig.postSchedule.dayOfWeek,
        });
        message.success("設定が保存されました！");
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : "保存に失敗しました";
        message.error(errMsg);
      }
    })();
  };

  /**
   * 投稿日時保存処理
   */
  const handleScheduleSave = async () => {
    try {
      const { postSchedule } = patternConfig;
      const idToken = await user?.getIdToken();
      if (!idToken) throw new Error("ログインが必要です");
      await upsertContextSchedule(idToken, {
        context: "BOT_SYSTEM",
        frequency: postSchedule.type,
        time: postSchedule.time,
        dayOfWeek: postSchedule.dayOfWeek,
      });
      message.success("投稿日時が保存されました！");
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : "保存に失敗しました";
      message.error(errMsg);
    }
  };

  /**
   * 投稿内容確認処理
   */
  const handleConfirmPost = () => {
    // ワード欄のバリデーション
    if (patternConfig.type === "並び替え") {
      const filteredWords =
        patternConfig.words?.filter((w) => w.trim() !== "") || [];
      if (filteredWords.length === 0) {
        message.error("ワードを設定してください");
        return;
      }
    }

    setModalOpen(true);
  };

  /**
   * 投稿テキストを生成
   */
  const generatePostText = () => {
    // 入力されたワードリストのみを表示
    if (patternConfig.words) {
      const filteredWords = patternConfig.words.filter((w) => w.trim() !== "");
      if (filteredWords.length > 0) {
        return filteredWords.join(" ");
      }
    }

    return "投稿内容を設定してください。";
  };

  /**
   * ワード入力追加
   */
  const handleAddWordInput = () => {
    setPatternConfig((prev) => ({
      ...prev,
      words: prev.words ? [...prev.words, ""] : [""],
    }));
  };

  /**
   * ワード入力変更
   * @param index 変更するワードのインデックス
   * @param value 変更後のワード
   */
  const handleWordChange = (index: number, value: string) => {
    setPatternConfig((prev) => {
      const newWords = prev.words ? [...prev.words] : [];
      newWords[index] = value;
      return { ...prev, words: newWords };
    });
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
    setPatternConfig((prev) => ({
      ...prev,
      postSchedule: {
        type,
        time,
        dayOfWeek,
      },
    }));
  };

  /**
   * プレビュー生成
   * @returns プレビュー結果
   */
  const generatePreview = () => {
    if (patternConfig.type === "並び替え" && patternConfig.words) {
      // 入力されたワードをランダムに並び替える
      const filteredWords = patternConfig.words.filter((w) => w.trim() !== "");
      if (filteredWords.length === 0) {
        setPreviewResult("ワードを設定してください。");
        setShuffledWords([]);
        return;
      }
      const shuffled = [...filteredWords].sort(() => Math.random() - 0.5);
      setShuffledWords(shuffled);
      setPreviewResult(`ワードをランダムに並び替えました。`);
    }
  };

  // 初期ロード時に保存済みスケジュールを読み込む
  useEffect(() => {
    (async () => {
      try {
        const idToken = await user?.getIdToken();
        if (!idToken) return;
        const sys = (await getSystemPatternSetting(idToken)) as {
          setting?: { patternType?: string; words?: string[] };
        };
        if (sys?.setting) {
          const setting = sys.setting;
          setPatternConfig((prev) => ({
            ...prev,
            type: (setting.patternType as unknown as PatternType) ?? prev.type,
            words: Array.isArray(setting.words)
              ? (setting.words as string[])
              : prev.words,
          }));
        }
        const res = await getContextSchedule(idToken, "BOT_SYSTEM");
        const s = res.schedule;
        if (!s) return;
        setPatternConfig((prev) => ({
          ...prev,
          postSchedule: {
            type: s.frequency as Frequency,
            time: s.scheduleTime,
            dayOfWeek: s.scheduleDay ?? undefined,
          },
        }));
      } catch {
        // 無視
      }
    })();
  }, [user]);

  return {
    patternConfig,
    setPatternConfig,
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
    selectedAuth,
    setSelectedAuth,
  };
};
