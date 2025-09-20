import { CredentialField, CredentialFile } from "@/types/settings.types";

// 設定項目の型定義
export interface ApiKeyItem {
  readonly name: string;
  readonly placeholder: string;
}

// 認証タブの型定義（統一版）
export interface AuthTab {
  id: string;
  name: string;
  color?: string;
  isEditing: boolean;
  settings: {
    [key: string]: string;
  };
  enabled: {
    [key: string]: boolean;
  };
  secretIds: {
    [key: string]: string;
  };
}

// 設定タブの型定義（API用）
export interface ApiTab {
  id: string;
  label: string;
  color?: string;
  credentialFields: CredentialField[];
  credentialFiles: CredentialFile[];
}

// 設定セクションの型定義
export interface ApiSection {
  id: string;
  provider: string;
  tabs: ApiTab[];
}

// 設定セクションの型定義（UI用）
export interface SettingSection {
  id: string;
  title: string;
  desc: string;
  apiKeyData: readonly ApiKeyItem[];
  addContent?: React.ReactNode;
}

// 色選択オプションの型定義
export interface ColorOption {
  label: string;
  value: string;
  className: string;
}

// タブ色設定の型定義
export interface TabColorConfig {
  active: string;
  inactive: string;
}
