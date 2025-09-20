import { useState } from "react";
import { defaultSuggestedTags } from "./TagInputSection.constants";

interface UseTagInputSectionProps {
  initialTags?: string[]; // 初期タグ
  onTagsChange?: (tags: string[]) => void; // タグ変更時のコールバック
  candidateTags?: string[]; // 事前定義タグ（未指定ならデフォルト）
}

export default function useTagInputSection({
  initialTags = [],
  onTagsChange,
  candidateTags = [],
}: UseTagInputSectionProps) {
  // タグ
  const [tags, setTags] = useState<string[]>(initialTags);
  // タグ入力
  const [tagInput, setTagInput] = useState("");
  // 候補タグ（props優先、なければデフォルト）
  const suggestedTags =
    (candidateTags?.length ?? 0) > 0 ? candidateTags : defaultSuggestedTags;

  /**
   * タグを追加する
   * @param tag 追加するタグ
   */
  const handleAddTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      const newTags = [...tags, tag];
      setTags(newTags);
      onTagsChange?.(newTags);
    }
  };

  /**
   * タグを削除する
   * @param tagToRemove 削除するタグ
   */
  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);
    setTags(newTags);
    onTagsChange?.(newTags);
  };

  /**
   * タグ入力時のキー押下時の処理
   * @param e キー押下時のイベント
   */
  const handleTagInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      handleAddTag(tagInput.trim());
      setTagInput("");
    }
  };

  /**
   * 候補タグをクリックした時の処理
   * @param tag クリックしたタグ
   */
  const handleSuggestedTagClick = (tag: string) => {
    handleAddTag(tag);
  };

  /**
   * タグセクションをリセットする
   */
  const resetTags = () => {
    setTags([]);
    setTagInput("");
  };

  return {
    // 状態
    tags,
    tagInput,
    suggestedTags,

    // ハンドラー
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyPress,
    handleSuggestedTagClick,
    resetTags,
    setTagInput,
  };
}
