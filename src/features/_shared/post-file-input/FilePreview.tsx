"use client";

import React from "react";
import Image from "next/image";
import { FileImage } from "lucide-react";
import { usePreviewImage } from "@/hooks/previewImage";

interface FilePreviewProps {
  file: File;
}

/**
 * ファイルプレビュー用コンポーネント
 */
export default function FilePreview({ file }: FilePreviewProps) {
  const src = usePreviewImage(file);
  const [error, setError] = React.useState(false);

  if (src && !error) {
    return (
      <Image
        src={src}
        alt={file.name}
        width={128}
        height={128}
        className="object-cover rounded"
        style={{ width: "128px", height: "128px" }}
        onError={() => setError(true)}
      />
    );
  }

  return <FileImage className="size-4 text-gray-500" />;
}
