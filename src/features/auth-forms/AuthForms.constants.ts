// エラーメッセージ
export const errorMessages = {
  emailRequired: "メールアドレスを入力してください",
  emailInvalid: "有効なメールアドレスを入力してください",
  passwordRequired: "パスワードを入力してください",
  passwordMin: "パスワードは6文字以上で入力してください",
};

// 成功メッセージ
export const successMessages = {
  loginSuccess: "ログインしました",
  signupSuccess: "アカウントを作成しました",
};

// ボタンラベル
export const buttonLabels = {
  login: "ログイン",
  signup: "新規登録",
  googleLogin: "Googleでログイン",
  googleSignup: "Googleで新規登録",
};

// タブ
interface TabItem {
  key: string;
  label: string;
}
export const tabList: Record<string, TabItem> = {
  login: {
    key: "login",
    label: "ログイン",
  },
  signup: {
    key: "signup",
    label: "新規登録",
  },
};
