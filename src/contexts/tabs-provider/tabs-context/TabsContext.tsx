"use client";

import { createContext } from "react";
import type {
  AuthOption,
  Mode,
} from "@/features/_shared/auth-selector/AuthSelector.type";

export interface TabsContextType {
  availableTabs: Record<Mode, AuthOption[]>;
  loading: boolean;
  tabsFetched: boolean;
  refetchTabs: () => Promise<void>;
}

export const TabsContext = createContext<TabsContextType | undefined>(
  undefined,
);
