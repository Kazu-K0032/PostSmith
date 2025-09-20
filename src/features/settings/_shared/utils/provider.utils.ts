export type Provider = "X" | "AKUMA_AI" | "OPENAI";
export type LocalTabColorId = "x" | "akumaAi" | "openAI";

/**
 * 設定タイトルからプロバイダーを取得
 * @param settingTitle 設定タイトル
 * @returns プロバイダー
 */
export function deriveProviderFromSettingTitle(settingTitle: string): Provider {
  if (settingTitle.includes("X")) return "X";
  if (settingTitle.includes("AkumaAI")) return "AKUMA_AI";
  if (settingTitle.includes("OpenAI")) return "OPENAI";
  return "X";
}

/**
 * 設定タイトルからローカルタブの色IDを取得
 * @param settingTitle 設定タイトル
 * @returns ローカルタブの色ID
 */
export function resolveLocalTabColorId(settingTitle: string): LocalTabColorId {
  if (settingTitle.includes("X")) return "x";
  if (settingTitle.includes("AkumaAI")) return "akumaAi";
  if (settingTitle.includes("OpenAI")) return "openAI";
  return "x";
}

/**
 * プロバイダーからローカルタブの色IDを取得
 * @param provider プロバイダー
 * @returns ローカルタブの色ID
 */
export function providerToLocalTabColorId(provider: Provider): LocalTabColorId {
  switch (provider) {
    case "X":
      return "x";
    case "AKUMA_AI":
      return "akumaAi";
    case "OPENAI":
      return "openAI";
    default:
      return "x";
  }
}
