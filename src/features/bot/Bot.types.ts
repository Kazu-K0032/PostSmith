// タブアイテム
export interface TabItem {
  id: string; // タブID
  title: string; // タブタイトル
  content: React.ReactNode; // タブコンテンツ
  icon: React.ReactNode; // タブアイコン
}
