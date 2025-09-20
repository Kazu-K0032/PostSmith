import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "antd";
import useTagInputSection from "./useTagInputSection";

interface TagInputSectionProps {
  initialTags?: string[]; // 初期タグ
  onTagsChange?: (tags: string[]) => void; // タグ変更時のコールバック
  candidateTags?: string[]; // 候補タグ
}

export default function TagInputSection({
  initialTags = [],
  onTagsChange,
  candidateTags = [],
}: TagInputSectionProps) {
  const {
    tags,
    tagInput,
    suggestedTags,
    handleRemoveTag,
    handleTagInputKeyPress,
    handleSuggestedTagClick,
    setTagInput,
  } = useTagInputSection({ initialTags, onTagsChange, candidateTags });

  return (
    <div className="space-y-4 mb-4">
      <Card title="タグ設定">
        {/* タグ入力 */}
        <div className="space-y-4">
          <label className="text-sm font-medium">タグ入力</label>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="タグを入力してEnterキーで追加"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyPress}
              />
            </div>
          </div>

          {/* 選択されたタグの表示 */}
          {tags.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">選択されたタグ</p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag: string, index: number) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 候補タグ */}
          {suggestedTags.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">候補タグ（クリックで追加）</p>
              <div className="flex flex-wrap gap-2">
                {suggestedTags.map((tag: string) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    onClick={() => handleSuggestedTagClick(tag)}
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
