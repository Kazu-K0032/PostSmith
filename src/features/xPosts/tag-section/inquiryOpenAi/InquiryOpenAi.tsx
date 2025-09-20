"use client";

import { useInquiryOpenAi } from "./InquiryOpenAiHook";
import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

interface InquiryOpenAiProps {
  imageUrl: string;
  tags: string[];
  selectedAuthTabs?: SelectedAuthTab[];
}

const InquiryOpenAi = ({
  imageUrl,
  tags,
  selectedAuthTabs,
}: InquiryOpenAiProps) => {
  const { loading, result, error, inquire } = useInquiryOpenAi();

  return (
    <div className="flex flex-col gap-4">
      <button
        className="w-[200px] px-4 py-2 bg-blue-500 text-white rounded mx-auto hover:cursor-pointer"
        onClick={() => inquire({ imageUrl, tags, selectedAuthTabs })}
        disabled={loading}
      >
        OpenAIに問い合わせ
      </button>
      {error && <div className="text-red-500">{error}</div>}
      <div>
        <div className="font-bold mb-1">情景のタイトル</div>
        <div className="border p-2 rounded min-h-[4em] bg-gray-50 border-gray-300">
          {loading
            ? "生成中..."
            : result?.title || "タイトルが生成されていません"}
        </div>
      </div>
      <div>
        <div className="font-bold mb-1">女の子が言いそうな一言</div>
        <div className="border p-2 rounded min-h-[4em] bg-gray-50 border-gray-300">
          {loading
            ? "生成中..."
            : result?.girlLine || "セリフが生成されていません"}
        </div>
      </div>
    </div>
  );
};

export { InquiryOpenAi };
