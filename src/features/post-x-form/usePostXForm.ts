import { useState } from "react";

interface UsePostXProps {
  initialText?: string; // 初期テキスト
  initialTags?: string[]; // 初期タグ
  onSuccess?: () => void; // 成功時のコールバック
  onError?: (error: string) => void; // エラー時のコールバック
}

export const usePostXForm = ({
  initialText = "",
  onSuccess,
  onError,
}: UsePostXProps) => {
  // 選択されたファイル
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  // テキスト
  const [text, setText] = useState(initialText);

  /**
   * ファイル選択時の処理
   * @param files 選択されたファイル
   */
  const handleFilesChange = (files: File[]) => {
    setSelectedFiles(files);
  };

  /**
   * テキストを変更する
   * @param newText 変更後のテキスト
   */
  const handleTextChange = (newText: string) => {
    setText(newText);
  };

  /**
   * フォームをリセットする
   */
  const resetForm = () => {
    setSelectedFiles([]);
    setText("");
  };

  return {
    // 状態
    selectedFiles,
    text,

    // ハンドラー
    handleFilesChange,
    handleTextChange,
    resetForm,

    // コールバック
    onSuccess,
    onError,
  };
};

export const usePostX = ({
  initialText = "",
  onSuccess,
  onError,
}: UsePostXProps) => {
  // 選択されたファイル
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  // テキスト
  const [text, setText] = useState(initialText);

  /**
   * ファイル選択時の処理
   * @param files 選択されたファイル
   */
  const handleFilesChange = (files: File[]) => {
    setSelectedFiles(files);
  };

  /**
   * テキストを変更する
   * @param newText 変更後のテキスト
   */
  const handleTextChange = (newText: string) => {
    setText(newText);
  };

  /**
   * フォームをリセットする
   */
  const resetForm = () => {
    setSelectedFiles([]);
    setText("");
  };

  return {
    // 状態
    selectedFiles,
    text,

    // ハンドラー
    handleFilesChange,
    handleTextChange,
    resetForm,

    // コールバック
    onSuccess,
    onError,
  };
};
