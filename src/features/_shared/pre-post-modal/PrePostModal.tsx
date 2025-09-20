"use client";

import React from "react";
import Image from "next/image";
import { Modal, message } from "antd";
import { Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { postTextToTwitter, postImageToTwitter } from "@/lib/api/twitter";
import { usePrePostModal } from "./usePrePostModal";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

type Mode = "Immediately" | "Regular";

interface PrePostModalProps {
  mode: Mode;
  open: boolean; // モーダルの開閉
  setOpen: (open: boolean) => void; // モーダルの開閉を設定
  scheduledAt?: string; // スケジュール日時
  setScheduledAt?: (v: string) => void; // スケジュール日時を設定
  loading: boolean; // ローディング
  setLoading: (v: boolean) => void; // ローディングを設定
  description?: string; // 補足説明
  handleScheduledAtChange?: (v: string) => void | undefined; // スケジュール日時を変更
  postText: string; // テキスト
  tags?: string[]; // タグ
  images?: (string | File)[]; // 画像
  selectedAuthTabs?: SelectedAuthTab[]; // 選択された認証タブ
  // 定期投稿（Regular）時の実行コールバック
  onScheduleRecurring?: () => Promise<void>;
}

export default function PrePostModal({
  mode,
  open,
  setOpen,
  loading,
  setLoading,
  description,
  postText,
  scheduledAt: externalScheduledAt = undefined,
  handleScheduledAtChange: externalHandleScheduledAtChange = undefined,
  tags = [],
  images = [],
  selectedAuthTabs = [],
  onScheduleRecurring,
}: PrePostModalProps) {
  // messageを直接使用

  // フックから内部状態を取得
  const {
    scheduledAt: internalScheduledAt,
    setScheduledAt: setInternalScheduledAt,
    loading: internalLoading,
    setLoading: setInternalLoading,
  } = usePrePostModal();

  const scheduledAtValue = externalScheduledAt ?? internalScheduledAt;
  const setScheduledAtValue =
    externalHandleScheduledAtChange ?? setInternalScheduledAt;
  const loadingValue = loading ?? internalLoading;
  const setLoadingValue = setLoading ?? setInternalLoading;

  /**
   * 投稿ボタン押下時
   */
  const handlePost = async () => {
    setLoadingValue(true);
    try {
      // ローカル環境でスケジュール投稿が指定されている場合のチェック
      if (scheduledAtValue && typeof window !== "undefined") {
        const isLocalhost =
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1";
        if (isLocalhost) {
          message.error(
            "ローカルサーバーではスケジュール投稿を実行できません。本番環境でお試しください。",
          );
          return;
        }
      }

      // 画像がある場合は画像付きの投稿を行う
      if (images.length > 0) {
        await postImageToTwitter({
          text: postText,
          images: images.map((img) => img as File),
          tags,
          scheduledAt: scheduledAtValue ?? undefined,
          selectedAuthTabs,
        });
      } else {
        await postTextToTwitter({
          text: postText,
          tags,
          scheduledAt: scheduledAtValue ?? undefined,
          selectedAuthTabs,
        });
      }
      message.success("投稿が完了しました！");
      setOpen(false);
    } catch (error) {
      const errorMessage = "投稿に失敗しました";

      if (error instanceof Error) {
        // ローカル環境でのスケジュール投稿エラーの特別処理
        if (
          error.message.includes(
            "ローカルサーバーではスケジュール投稿を実行できません",
          )
        ) {
          message.error(error.message);
        }
        // レート制限エラーの特別処理
        else if (error.message.includes("レート制限")) {
          message.warning(
            "Twitter APIのレート制限に達しました。しばらく待ってから再試行してください。",
          );
        } else {
          message.error(error.message);
        }
      } else {
        message.error(errorMessage);
      }

      console.error("投稿エラー:", error);
    } finally {
      setLoadingValue(false);
    }
  };

  /**
   * 定期投稿ボタン押下時
   */
  const handleSchedulePost = async () => {
    // ローカル環境での定期投稿チェック
    if (typeof window !== "undefined") {
      const isLocalhost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      if (isLocalhost) {
        message.error(
          "ローカルサーバーでは定期投稿を実行できません。本番環境でお試しください。",
        );
        return;
      }
    }

    if (!onScheduleRecurring) {
      message.error("定期投稿の設定処理が未実装です");
      return;
    }
    setLoadingValue(true);
    try {
      await onScheduleRecurring();
      message.success("定期投稿を設定しました");
      setOpen(false);
    } catch (error) {
      const errMsg =
        error instanceof Error ? error.message : "定期投稿の設定に失敗しました";
      message.error(errMsg);
    } finally {
      setLoadingValue(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={() => setOpen(false)}
      title={
        <div>
          <div className="text-lg font-bold">投稿プレビュー</div>
          {description && (
            <div className="text-sm text-gray-500 mt-1">{description}</div>
          )}
        </div>
      }
      centered
      width={800}
      okText={mode === "Immediately" ? "投稿する" : "定期投稿開始"}
      onOk={mode === "Immediately" ? handlePost : handleSchedulePost}
      confirmLoading={loadingValue}
      okButtonProps={{ disabled: loadingValue }}
      cancelText="キャンセル"
    >
      <div className="px-6 pt-6 pb-2 border-2 border-solid rounded-2xl">
        {/* テキストとタグ */}
        <div className="text-lg text-black break-words mb-2 leading-tight">
          {postText?.split("\n").map((line, index) => (
            <React.Fragment key={index}>
              {line}
              {index < postText?.split("\n").length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag, i) => (
            <Badge
              key={i}
              variant="secondary"
              className="bg-black-22303c text-blue-1da1f2 border-none text-lg"
            >
              #{tag}
            </Badge>
          ))}
        </div>

        {/* 画像プレビュー */}
        {images.length > 0 && (
          <div className="mt-2 flex gap-4 w-full">
            {images.map((img, i) => {
              const imageSrc =
                typeof img === "string" ? img : URL.createObjectURL(img);
              return (
                <div
                  key={i}
                  className="w-48 h-48 flex-shrink-0 flex items-center justify-center scroll-ml-4 overflow-x-auto"
                >
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt="preview"
                      width={192}
                      height={192}
                      className="object-cover block"
                      style={{
                        width: "192px",
                        height: "192px",
                      }}
                    />
                  ) : (
                    <div className="w-48 h-48 bg-gray-100 flex items-center justify-center rounded">
                      <span className="text-gray-400 text-sm">画像なし</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* スケジュールとボタン */}
      {setScheduledAtValue && mode === "Immediately" && (
        <div
          style={{
            marginTop: "16px",
            paddingLeft: "1.5rem",
            paddingBottom: "1.5rem",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-gray-400" />
            <Input
              type="datetime-local"
              value={scheduledAtValue ?? undefined}
              onChange={(e) => setScheduledAtValue?.(e.target.value)}
              className="text-black w-56"
              min={new Date().toISOString().slice(0, 16)}
            />
            <span className="text-gray-400">（任意）</span>
          </div>
          {/* ローカル環境での注意書き */}
          {typeof window !== "undefined" &&
            (window.location.hostname === "localhost" ||
              window.location.hostname === "127.0.0.1") && (
              <div className="text-orange-600 text-sm mt-2">
                ⚠️
                ローカルサーバーではスケジュール投稿は実行されません。本番環境でお試しください。
              </div>
            )}
        </div>
      )}
    </Modal>
  );
}
