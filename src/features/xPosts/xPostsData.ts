// 定数定義
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif"];
export const INPUT_WIDTH = "w-full sm:w-[480px]";
export const DATE_PICKER_WIDTH = "w-full sm:w-[240px]";
export const VALIDATION_ERRORS = {
  MAX_IMAGE_SIZE: "画像のサイズが大きすぎます（5MB以下にしてください）",
  ALLOWED_IMAGE_TYPES: "画像の形式が対応していません（JPEG、PNG、GIFのみ）",
  POST_CONTENT: "投稿内容を入力してください",
  POST_IMAGE: "画像を選択してください",
  POST_DATE: "投稿日時を設定してください",
  IMAGE_UPLOAD_ERROR: "画像のアップロード中にエラーが発生しました",
  TAG_FETCH_ERROR: "タグ情報の取得に失敗しました",
};
