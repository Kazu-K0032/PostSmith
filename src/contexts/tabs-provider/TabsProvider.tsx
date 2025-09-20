import React from "react";
import { TabsContext } from "./tabs-context/TabsContext";
import { useTabsProvider } from "./useTabsProvider";

export default function TabsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const tabsProviderValue = useTabsProvider();

  return (
    <TabsContext.Provider value={tabsProviderValue}>
      {children}
    </TabsContext.Provider>
  );
}
