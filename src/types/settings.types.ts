export interface CredentialField {
  id?: string;
  fieldKey: string;
  secretId: string; // Secret ManagerのシークレットID
  isSecret: boolean;
  enabled?: boolean; // 有効化状態
  value?: string; // 実際の認証情報の値
  createdAt?: string;
  updatedAt?: string;
}

export interface CredentialFile {
  id?: string;
  fileKind: string;
  secretId: string; // Secret ManagerのシークレットID
  fileName?: string; // アップロードされたファイルの実際の名前
  createdAt?: string;
  updatedAt?: string;
  fileContent?: string; // API送信用のファイル内容（Secret Manager保存用）
}

export interface ApiTab {
  id: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
  color?: string;
  createdAt: string;
  updatedAt: string;
  credentialFields: CredentialField[];
  credentialFiles: CredentialFile[];
}

export interface ApiSection {
  id: string;
  userId: string;
  provider: string;
  createdAt: string;
  updatedAt: string;
  tabs: ApiTab[];
}

export interface PutSettingsData {
  tabId: string;
  credentialFields: CredentialField[];
  credentialFiles: CredentialFile[];
}

// Secret Manager関連の型定義
export interface SecretManagerBatchResponse {
  success: boolean;
  results: Record<
    string,
    {
      data: string | Record<string, unknown>;
      exists: boolean;
    }
  >;
}

export interface SecretManagerBatchRequest {
  secretKeys: string[];
}

export interface SecretValueParseResult {
  data: string | Record<string, unknown>;
  exists: boolean;
}
