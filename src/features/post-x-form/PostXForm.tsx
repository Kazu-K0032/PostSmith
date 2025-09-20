"use client";

import { useState } from "react";
import { Layout } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PostFileInput } from "../_shared/post-file-input/PostFileInput";
import PrePostModal from "@/features/_shared/pre-post-modal/PrePostModal";
import TagInputSection from "@/features/_shared/tag-input-section/TagInputSection";
import { usePostXForm } from "./usePostXForm";
import { usePrePostModal } from "@/features/_shared/pre-post-modal/usePrePostModal";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

interface PostXProps {
  text?: string; // テキスト
  imageUrls?: string[]; // 画像URL
  tags?: string[]; // タグ
  selectedAuthTabs?: SelectedAuthTab[]; // 選択された認証タブ
  onSuccess?: () => void; // 成功時のコールバック
  onError?: (error: string) => void; // エラー時のコールバック
}

export default function PostXForm({
  text: initialText,
  imageUrls,
  tags: initialTags,
  selectedAuthTabs,
  onSuccess,
  onError,
}: PostXProps) {
  const { selectedFiles, text, handleFilesChange, handleTextChange } =
    usePostXForm({
      initialText,
      onSuccess,
      onError,
    });

  // タグの状態管理
  const [currentTags, setCurrentTags] = useState<string[]>(initialTags || []);

  // プレビューモーダルの状態管理
  const {
    open,
    setOpen,
    scheduledAt,
    loading,
    setLoading,
    handleScheduledAtChange,
  } = usePrePostModal();

  // 画像プレビュー用
  const previewImages =
    selectedFiles.length > 0 ? selectedFiles : imageUrls || [];

  return (
    <>
      <Layout.section>
        <Typography.h2>Xに投稿する</Typography.h2>

        <Card>
          <CardHeader>
            <CardTitle>X (Twitter) への投稿</CardTitle>
          </CardHeader>
          <CardContent>
            {/* ファイル選択 */}
            <div className="space-y-4 mb-4">
              <PostFileInput
                onFilesChange={handleFilesChange}
                maxFiles={4}
                acceptedTypes="image/png, image/jpeg, image/jpg, image/gif"
                label="投稿する画像を選択"
                placeholder="画像ファイルを選択してください（最大4枚）"
              />
            </div>

            {/* テキスト */}
            <div className="space-y-4 mb-4">
              <label className="text-sm font-medium">投稿テキスト</label>
              <textarea
                placeholder="投稿するテキストを入力してください"
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                rows={5}
              />
            </div>

            {/* タグ */}
            <TagInputSection
              initialTags={initialTags}
              onTagsChange={setCurrentTags}
            />

            {/* プレビューモーダルを開くボタン */}
            <div className="flex justify-end mt-6">
              <button
                type="button"
                className="text-white rounded px-4 py-2 font-bold hover:bg-[#989b9d] transition bg-blue-500 hover:cursor-pointer"
                onClick={() => {
                  setOpen(true);
                }}
              >
                Xに投稿する
              </button>
            </div>
            <PrePostModal
              mode="Immediately"
              open={open}
              setOpen={setOpen}
              loading={loading}
              setLoading={setLoading}
              description="投稿内容を確認してから投稿を実行します"
              postText={text}
              scheduledAt={scheduledAt}
              handleScheduledAtChange={handleScheduledAtChange}
              tags={currentTags}
              images={previewImages}
              selectedAuthTabs={selectedAuthTabs}
            />
          </CardContent>
        </Card>
      </Layout.section>
    </>
  );
}
