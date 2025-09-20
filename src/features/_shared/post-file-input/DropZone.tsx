"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { Upload } from "lucide-react";

interface DropZoneProps {
  placeholder?: string;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onClick: () => void;
  className?: string;
}

/**
 * ドラッグ&ドロップエリアコンポーネント
 */
export default function DropZone({
  placeholder = "ファイルを選択してください",
  onDrop,
  onDragOver,
  onClick,
  className,
}: DropZoneProps) {
  return (
    <div
      className={cn(
        "border-2 border-dashed border-gray-300 rounded-lg p-6 text-center transition-colors",
        "hover:border-blue-500 hover:bg-blue-50/50 hover:cursor-pointer",
        className,
      )}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onClick={onClick}
    >
      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
      <p className="text-sm text-gray-600 mb-2">{placeholder}</p>
      <p className="text-xs text-gray-500">
        またはファイルをドラッグ&ドロップしてください
      </p>
    </div>
  );
}
