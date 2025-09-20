"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePostFileInput } from "./usePostFileInput";
import DropZone from "./DropZone";
import FileList from "./FileList";

interface FileInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  onFilesChange?: (files: File[]) => void; // ファイル選択時のコールバック
  maxFiles?: number; // 最大選択可能ファイル数
  acceptedTypes?: string; // 受け入れるファイルタイプ
  label?: string; // ラベル
  placeholder?: string; // プレースホルダー
}

const PostFileInput = React.forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      className,
      onFilesChange,
      maxFiles = 4,
      acceptedTypes = "image/png, image/jpeg, image/jpg, image/gif",
      label = "ファイルを選択",
      placeholder,
      ...props
    },
    ref,
  ) => {
    // フックからロジックを取得
    const {
      selectedFiles,
      inputRef,
      handleFileChange,
      removeFile,
      handleDrop,
      handleDragOver,
      openFileDialog,
    } = usePostFileInput({
      maxFiles,
      acceptedTypes,
      onFilesChange,
    });

    // refをinputに両方渡す
    const setRefs = (el: HTMLInputElement) => {
      if (typeof ref === "function") {
        ref(el);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
      }
      inputRef.current = el;
    };

    return (
      <div className={cn("space-y-4", className)}>
        <Label htmlFor="file-input">{label}</Label>

        {/* ドラッグ&ドロップエリア */}
        <DropZone
          placeholder={placeholder}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={openFileDialog}
        />

        {/* 隠しファイル入力 */}
        <Input
          ref={setRefs}
          type="file"
          multiple
          accept={acceptedTypes}
          onChange={handleFileChange}
          className="hidden"
          {...props}
        />

        {/* 選択されたファイルの表示 */}
        <FileList
          files={selectedFiles}
          maxFiles={maxFiles}
          onRemoveFile={removeFile}
        />
      </div>
    );
  },
);

PostFileInput.displayName = "PostFileInput";

export { PostFileInput };
