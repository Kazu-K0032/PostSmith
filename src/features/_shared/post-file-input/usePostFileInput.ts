import { useState, useRef, useCallback } from "react";

interface UsePostFileInputProps {
  maxFiles?: number;
  acceptedTypes?: string;
  onFilesChange?: (files: File[]) => void;
}

export const usePostFileInput = ({
  maxFiles = 4,
  acceptedTypes = "image/png, image/jpeg, image/jpg, image/gif",
  onFilesChange,
}: UsePostFileInputProps) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * ファイル選択時の処理
   * @param event ファイル選択時のイベント
   * @returns ファイル選択時の処理
   */
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);

      if (files.length + selectedFiles.length > maxFiles) {
        alert(`最大${maxFiles}ファイルまで選択できます`);
        return;
      }

      const newFiles = [...selectedFiles, ...files];
      setSelectedFiles(newFiles);
      onFilesChange?.(newFiles);
    },
    [selectedFiles, maxFiles, onFilesChange],
  );

  /**
   * ファイルを削除
   * @param index 削除するファイルのインデックス
   * @returns ファイル削除時の処理
   */
  const removeFile = useCallback(
    (index: number) => {
      const newFiles = selectedFiles.filter((_, i) => i !== index);
      setSelectedFiles(newFiles);
      onFilesChange?.(newFiles);
    },
    [selectedFiles, onFilesChange],
  );

  /**
   * ドラッグ&ドロップでファイルを選択
   * @param event ドラッグ&ドロップ時のイベント
   * @returns ドラッグ&ドロップ時の処理
   */
  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const files = Array.from(event.dataTransfer.files);

      // acceptedTypesに基づいてファイルをフィルタリング
      const acceptedFileTypes = acceptedTypes
        .split(",")
        .map((type) => type.trim());
      const filteredFiles = files.filter((file) =>
        acceptedFileTypes.some((type) => file.type === type),
      );

      if (filteredFiles.length !== files.length) {
        alert(`受け入れ可能なファイルタイプ: ${acceptedTypes}`);
      }

      if (filteredFiles.length + selectedFiles.length > maxFiles) {
        alert(`最大${maxFiles}ファイルまで選択できます`);
        return;
      }

      const newFiles = [...selectedFiles, ...filteredFiles];
      setSelectedFiles(newFiles);
      onFilesChange?.(newFiles);
    },
    [selectedFiles, maxFiles, acceptedTypes, onFilesChange],
  );

  /**
   * ドラッグオーバー時の処理
   * @param event ドラッグオーバー時のイベント
   * @returns ドラッグオーバー時の処理
   */
  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
    },
    [],
  );

  /**
   * ファイル選択ダイアログを開く
   * @returns ファイル選択ダイアログを開く
   */
  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return {
    selectedFiles,
    inputRef,
    handleFileChange,
    removeFile,
    handleDrop,
    handleDragOver,
    openFileDialog,
  };
};
