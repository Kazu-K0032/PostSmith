// 認証タブの型定義
export interface AuthOption {
  label: string; // 認証タブのラベル
  value: string; // 認証タブの値
  description?: string; // 認証タブの説明
  credentialFields?: Array<{
    fieldKey: string;
    value?: string;
    isSecret: boolean;
  }>;
  isActive?: boolean;
}

export type Mode = "X" | "AkumaAi" | "OpenAi";

// 認証セレクターの設定型定義
export interface AuthSelectorConfig {
  mode: Mode;
  value: string;
}

// システムで定義される認証タブの型定義
export interface SystemAuthTabs {
  X: AuthOption[];
  AkumaAi: AuthOption[];
  OpenAi: AuthOption[];
}

// 選択された認証タブの型定義
export interface SelectedAuthTab {
  mode: Mode;
  value: string;
}

// 利用可能な認証タイプの型定義
export type AvailableMode = Mode;

// 設定誘導のための型定義
export interface SettingsNavigation {
  enabled: boolean; // 設定誘導を有効にするかどうか
  settingsPath?: string; // 設定ページのパス（デフォルト: CONTENT_CONFIG.SETTINGS.path）
  message?: string; // カスタムメッセージ
}
