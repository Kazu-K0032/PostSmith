import type { SettingSection } from "./_shared/types/common.types";
import { API_KEY_DATA } from "./_shared/constants/providers.constants";

export const settingSections: SettingSection[] = [
  {
    id: "x",
    title: "X APIキーの設定",
    desc: "Developer Portalから取得したAPIキーを設定してください。",
    apiKeyData: API_KEY_DATA.x,
  },
  {
    id: "AKUMA_AI",
    title: "AkumaAI APIキーの設定",
    desc: "「認証ファイルの作成」から取得したstate.jsonファイルを選択してください。",
    apiKeyData: API_KEY_DATA.akumaAi,
  },
  {
    id: "openAI",
    title: "OpenAI APIキーの設定",
    desc: "OpenAI APIドキュメントから取得したAPIキーを設定してください。",
    apiKeyData: API_KEY_DATA.openAI,
  },
];
