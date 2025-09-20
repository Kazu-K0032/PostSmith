import type {
  Mode,
  AuthOption,
} from "@/features/_shared/auth-selector/AuthSelector.type";

export const INITIAL_TABS_STATE: Record<Mode, AuthOption[]> = {
  X: [],
  AkumaAi: [],
  OpenAi: [],
};

export const PROVIDER_MAPPING: Record<string, Mode> = {
  X: "X",
  AKUMA_AI: "AkumaAi",
  OPENAI: "OpenAi",
  AkumaAI: "AkumaAi",
  OpenAI: "OpenAi",
};
