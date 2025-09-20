import { Typography } from "@/components/ui/typography";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { INPUT_WIDTH } from "../xPostsData";

interface ImageUploadSectionProps {
  imageUrls: string[];
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ImageUploadSection = ({
  imageUrls,
  onImageUpload,
}: ImageUploadSectionProps) => {
  return (
    <div>
      <Typography.h2 className="mb-2">投稿画像選択</Typography.h2>
      <Input
        type="file"
        accept="image/*"
        multiple
        onChange={onImageUpload}
        className={`${INPUT_WIDTH} border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white rounded-md shadow-sm transition hover:border-blue-500 hover:ring-blue-100 hover:cursor-pointer`}
        aria-label="投稿画像を選択"
      />
      {imageUrls.length > 0 && (
        <div className="mt-2 flex gap-2 flex-wrap">
          {imageUrls.map((url, idx) => (
            <div
              key={idx}
              className="relative w-48 h-48 rounded shadow overflow-hidden"
            >
              <Image
                src={url}
                alt={`投稿画像${idx + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
