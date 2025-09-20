import type {
  AuthOption,
  Mode,
} from "@/features/_shared/auth-selector/AuthSelector.type";

export interface TabsProviderType {
  availableTabs: Record<Mode, AuthOption[]>;
  loading: boolean;
  tabsFetched: boolean;
  refetchTabs: () => Promise<void>;
}

export interface ProviderData {
  provider: string;
  tabs: Array<{ label: string; id: string }>;
}

export interface TabData {
  label: string;
  id: string;
  isActive?: boolean;
  credentialFields?: Array<{
    fieldKey: string;
    value?: string;
    isSecret: boolean;
  }>;
}
