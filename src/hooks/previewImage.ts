import { useEffect, useState } from "react";

/**
 * 画像ファイルのプレビューURLを生成・管理するカスタムフック。
 * - 画像ファイルの場合はURL.createObjectURLでプレビューURLを生成
 * - クリーンアップ時にrevokeObjectURLでメモリリークを防止
 * - 画像以外の場合はnullを返す
 *
 * @param file プレビューしたいFileオブジェクト
 * @returns 画像プレビュー用のURL（string）またはnull
 */
export function usePreviewImage(file: File | null): string | null {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setSrc(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setSrc(null);
    }
  }, [file]);

  return src;
}
