/**
 * Wikipedia インフォボックスのCSSセレクタ定義
 */
const WIKIPEDIA_SELECTORS = {
  // インフォボックステーブル
  INFOBOX: "table.infobox.bordered, table.infobox",

  // テーブル行
  ROW: "tr",

  // ヘッダーセル
  HEADER: "th",

  // データセル
  DATA: "td",

  // 最初の行（タイトル行）
  FIRST_ROW: "tr:first-child",
} as const;

/**
 * 作者関連のヘッダーテキスト
 */
const AUTHOR_HEADERS = [
  "作者",
  "著者",
  "原作者",
  "原作・原案など",
  "原作",
] as const;

/**
 * 出版社関連のヘッダーテキスト
 */
const PUBLISHER_HEADERS = ["出版社", "アニメーション制作"] as const;

/**
 * 注釈を除去する正規表現
 */
const ANNOTATION_REGEX = /\[注釈 \d+\]/g;

/**
 * 改行とbrタグを除去する正規表現
 */
const NEWLINE_REGEX = /\n|br/g;

export {
  WIKIPEDIA_SELECTORS,
  AUTHOR_HEADERS,
  PUBLISHER_HEADERS,
  ANNOTATION_REGEX,
  NEWLINE_REGEX,
};
