import { mockLyrics } from "@/mocks/_index";

/**
 * サンプル歌詞を取得する関数
 * @returns サンプル歌詞の文字列
 */
export const getSampleLyrics = (): string => {
  return mockLyrics.SAMPLE_LYRICS;
};

/**
 * 歌詞の文字数をカウントする関数
 * @param lyrics 歌詞の文字列
 * @returns 文字数
 */
export const countCharacters = (lyrics: string): number => {
  return lyrics.length;
};

/**
 * 歌詞の行数をカウントする関数
 * @param lyrics 歌詞の文字列
 * @returns 行数
 */
export const countLines = (lyrics: string): number => {
  return lyrics.split("\n").filter((line) => line.trim() !== "").length;
};
