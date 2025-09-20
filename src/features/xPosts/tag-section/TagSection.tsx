"use client";
import { Button } from "antd";
import Image from "next/image";
import { Typography } from "@/components/ui/typography";
import { Input } from "@/components/ui/input";
import { INPUT_WIDTH } from "../xPostsData";
import useTagSection from "./useTagSection";
import PostX from "@/features/post-x-form/PostXForm";
import { InquiryOpenAi } from "./inquiryOpenAi/InquiryOpenAi";
import AuthSelector from "@/features/_shared/auth-selector/AuthSelector";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

export default function TagSection() {
  const {
    link,
    setLink,
    imageUrl,
    handleFetchTags,
    isLoading,
    tags,
    text,
    onSuccess,
    onError,
    selectedAuthTabs,
    handleAuthTabsChange,
    selectionsLoaded,
  } = useTagSection();

  const onAuthTabsChange = (selectedTabs: SelectedAuthTab[]) => {
    handleAuthTabsChange(selectedTabs);
  };

  return (
    <div className="flex flex-col gap-8">
      {selectionsLoaded ? (
        <AuthSelector
          key={selectedAuthTabs.map((t) => `${t.mode}:${t.value}`).join("|")}
          availableModes={["X", "AkumaAi", "OpenAi"]}
          selectedTabs={selectedAuthTabs}
          onTabsChange={onAuthTabsChange}
          useDynamicTabs={true}
        />
      ) : (
        <div className="w-full max-w-[600px] h-9 bg-gray-100 rounded animate-pulse" />
      )}
      <section>
        <Typography.h2 className="mb-2">
          リンクから画像とタグ情報を取得
        </Typography.h2>

        {/* リンク入力 */}
        <div className="flex gap-2 items-end">
          <Input
            placeholder="画像・タグ情報を取得したいリンクを入力"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className={`${INPUT_WIDTH} border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white rounded-md shadow-sm transition hover:border-blue-500 hover:ring-blue-100`}
          />
          <Button
            type="primary"
            onClick={handleFetchTags}
            loading={isLoading}
            disabled={isLoading || !link.trim()}
          >
            取得
          </Button>
        </div>
        {imageUrl && (
          <div className="mt-4">
            <Image
              src={imageUrl}
              alt="AkumaAI画像"
              width={300}
              height={200}
              className="max-w-300 h-auto"
            />
          </div>
        )}
        {tags && tags.length > 0 && (
          <div className="mt-2 flex gap-2 flex-wrap">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* リンクからOpenAI APIに受け渡す */}
      <section>
        <Typography.h2 className="mb-2">OpenAI APIに受け渡す</Typography.h2>
        <InquiryOpenAi
          imageUrl={imageUrl}
          tags={tags}
          selectedAuthTabs={selectedAuthTabs}
        />
      </section>

      {/* 送信 */}
      <PostX
        text={text}
        imageUrls={[imageUrl]}
        tags={tags}
        selectedAuthTabs={selectedAuthTabs}
        onSuccess={onSuccess}
        onError={onError}
      />
    </div>
  );
}
