import { WikipediaData, WikipediaResponse } from "../types";
import { buildWikipediaUrl } from "../utils/encode";
import { fetchWikipediaHtml, scrapeWikipediaData } from "../parser/scraper";

/**
 * Wikipediaから作品情報を取得する
 * @param title 作品名
 * @returns Wikipedia情報
 */
const fetchWikipediaInfo = async (
  title: string
): Promise<WikipediaResponse> => {
  // URLを生成
  const url = buildWikipediaUrl(title);

  // HTMLを取得
  const html = await fetchWikipediaHtml(url);

  // データをスクレイピング
  const scrapedData = scrapeWikipediaData(html);

  // 完全なデータオブジェクトを作成
  const data: WikipediaData = {
    ...scrapedData,
    url,
  };

  return {
    title: data.title,
    author: data.author,
    publisher: data.publisher,
    url,
  };
};

export { fetchWikipediaInfo };
