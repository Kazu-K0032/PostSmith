import { Typography } from "@/components/ui/typography";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "antd";

interface ContentInputSectionProps {
  content: string;
  tags: string;
  suggestedTitle: string;
  suggestedMessage: string;
  showValidation: boolean;
  onContentChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSuggestFromTags: () => void;
}

export const ContentInputSection = ({
  content,
  tags,
  suggestedTitle,
  suggestedMessage,
  showValidation,
  onContentChange,
  onSuggestFromTags,
}: ContentInputSectionProps) => {
  return (
    <div>
      <Typography.h2 className="mb-2">コンテンツ入力欄</Typography.h2>
      <div className="flex gap-2 mb-2">
        <Button
          type="default"
          onClick={onSuggestFromTags}
          className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
        >
          タグ名から推測
        </Button>
      </div>
      <div className="border-2 border-gray-200 rounded-lg bg-white shadow-sm">
        <Textarea
          placeholder="投稿内容を入力してください"
          className="w-full text-base"
          rows={6}
          value={content}
          onChange={onContentChange}
          aria-label="投稿内容入力欄"
        />
      </div>
      {tags ? (
        <div className="mt-2 space-y-1">
          {suggestedTitle && (
            <div className="text-red-600 text-sm font-medium">
              推測タイトル: {suggestedTitle}
            </div>
          )}
          {suggestedMessage && (
            <div className="text-red-600 text-sm font-medium">
              推測メッセージ: {suggestedMessage}
            </div>
          )}
        </div>
      ) : showValidation ? (
        <div className="mt-2 text-red-600 text-sm">
          タグ情報を取得してください
        </div>
      ) : null}
    </div>
  );
};
