import type { AUTH_PROVIDER_TYPE } from "@/constants/auth.constants";

// 認証プロバイダの型
export type ProviderType =
  (typeof AUTH_PROVIDER_TYPE)[keyof typeof AUTH_PROVIDER_TYPE];
