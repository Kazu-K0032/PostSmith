/**
 * 日本語タイトルをWikipedia URL用にエンコードする
 * @param title 作品名
 * @returns エンコードされたタイトル
 */
const encodeTitleForWikipedia = (title: string): string => {
  return encodeURIComponent(title);
};

/**
 * Wikipedia URLを生成する
 * @param title 作品名
 * @returns Wikipedia URL
 */
const buildWikipediaUrl = (title: string): string => {
  const encodedTitle = encodeTitleForWikipedia(title);
  return `https://ja.wikipedia.org/wiki/${encodedTitle}`;
};

export { encodeTitleForWikipedia, buildWikipediaUrl };
