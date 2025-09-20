import * as cheerio from "cheerio";
import { ScrapedData } from "../types";
import {
  WIKIPEDIA_SELECTORS,
  AUTHOR_HEADERS,
  PUBLISHER_HEADERS,
  ANNOTATION_REGEX,
  NEWLINE_REGEX,
} from "./selectors";

/**
 * WikipediaページからHTMLを取得する
 * @param url Wikipedia URL
 * @returns HTML文字列
 */
const fetchWikipediaHtml = async (url: string): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.text();
};

/**
 * HTMLからテキストを抽出し、注釈を除去する
 * @param text 元のテキスト
 * @returns クリーンアップされたテキスト
 */
const cleanText = (text: string): string => {
  return text.replace(ANNOTATION_REGEX, "").replace(NEWLINE_REGEX, "").trim();
};

/**
 * Wikipediaページから作品情報をスクレイピングする
 * @param html WikipediaページのHTML
 * @returns スクレイピングされたデータ
 */
const scrapeWikipediaData = (html: string): ScrapedData => {
  const $ = cheerio.load(html);

  const data: ScrapedData = {
    title: null,
    author: null,
    publisher: null,
  };

  // インフォボックスを取得
  const infobox = $(WIKIPEDIA_SELECTORS.INFOBOX);

  if (infobox.length === 0) {
    return data;
  }

  // タイトルを取得（最初の行のヘッダー）
  const titleRow = infobox.find(WIKIPEDIA_SELECTORS.FIRST_ROW);
  const titleHeader = titleRow.find(WIKIPEDIA_SELECTORS.HEADER).first();

  if (titleHeader.length > 0) {
    data.title = cleanText(titleHeader.text());
  }

  // 各行を解析して作者・出版社情報を取得
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  infobox.find(WIKIPEDIA_SELECTORS.ROW).each((_, row: any) => {
    const header = $(row).find(WIKIPEDIA_SELECTORS.HEADER).first();
    const value = $(row).find(WIKIPEDIA_SELECTORS.DATA).first();

    if (header.length > 0 && value.length > 0) {
      const headerText = cleanText(header.text());
      const valueText = cleanText(value.text());

      // 作者情報の取得
      if (
        AUTHOR_HEADERS.includes(
          headerText as (typeof AUTHOR_HEADERS)[number]
        ) &&
        !data.author
      ) {
        data.author = valueText;
      }

      // 出版社情報の取得
      else if (
        PUBLISHER_HEADERS.includes(
          headerText as (typeof PUBLISHER_HEADERS)[number]
        ) &&
        !data.publisher
      ) {
        data.publisher = valueText;
      }
    }
  });

  return data;
};

export { fetchWikipediaHtml, cleanText, scrapeWikipediaData };
