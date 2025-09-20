/**
 * 構造タグを挿入する
 * @param structure 構造タグ
 * @param textareaRef textareaのref
 * @param setLyrics 歌詞を更新する関数
 * @returns
 */
const insertStructure = (
  structure: string,
  textareaRef: React.RefObject<HTMLTextAreaElement>,
  setLyrics: (value: string) => void
) => {
  const textarea = textareaRef.current;
  if (!textarea) return;

  // カーソル位置を取得
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const currentValue = textarea.value;

  // 現在位置に構造タグと改行を挿入
  const newValue =
    currentValue.substring(0, start) +
    structure +
    currentValue.substring(end);

  setLyrics(newValue);

  // カーソル位置を挿入したテキストの後ろに移動
  const newCursorPosition = start + structure.length;

  // 次のフレームでカーソル位置を設定
  setTimeout(() => {
    textarea.focus(); // テキストエリアにフォーカス
    textarea.setSelectionRange(newCursorPosition, newCursorPosition);
  }, 0); // 0ms遅延で次のフレームに実行（Reactの状態更新を待つ）
};

export { insertStructure };
