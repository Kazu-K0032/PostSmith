"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import FilePreview from "./FilePreview";

interface FileListProps {
  files: File[];
  maxFiles: number;
  onRemoveFile: (index: number) => void;
}

/**
 * 選択されたファイルのリスト表示コンポーネント
 */
export default function FileList({
  files,
  maxFiles,
  onRemoveFile,
}: FileListProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">
        選択されたファイル ({files.length}/{maxFiles})
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {files.map((file, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
          >
            <div className="flex items-center space-x-4">
              {/* 画像プレビュー or アイコン */}
              <FilePreview file={file} />
              <span className="text-sm text-gray-700 truncate">
                {file.name}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRemoveFile(index)}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
