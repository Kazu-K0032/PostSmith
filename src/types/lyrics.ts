// 歌詞関連の型
export interface Lyrics {
  id: string;
  content: string;
  title?: string;
  artist?: string;
  createdAt: Date;
  updatedAt: Date;
}
