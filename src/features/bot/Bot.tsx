"use client";

import { useState } from "react";
import { CpuIcon, BotIcon } from "lucide-react";
import Tab from "@/features/_shared/tab";
import SystemPattern from "./system-pattern/SystemPattern";
import AiPattern from "./ai-pattern/AiPattern";
import { TabItem } from "./Bot.types";

export default function BotPage() {
  const [tabs, setTabs] = useState<TabItem[]>([
    {
      id: "system",
      title: "システム",
      content: <SystemPattern />,
      icon: <CpuIcon className="mr-1 w-4 h-4" />,
    },
    {
      id: "ai",
      title: "AI",
      content: <AiPattern />,
      icon: <BotIcon className="mr-1 w-4 h-4" />,
    },
  ]);

  const [nextTabId, setNextTabId] = useState(3);

  const handleAddTab = () => {
    // システムタブをテンプレートとして使用
    const templateTab = tabs.find((tab) => tab.id === "system");
    if (templateTab) {
      const newTab: TabItem = {
        id: `tab-${nextTabId}`,
        title: `システム ${nextTabId}`,
        content: <div>システム {nextTabId}</div>,
        icon: <CpuIcon className="mr-1 w-4 h-4" />,
      };

      setTabs((prev) => [...prev, newTab]);
      setNextTabId((prev) => prev + 1);
    }
  };

  return (
    <div className="px-4 py-6">
      <Tab
        tabs={tabs}
        defaultValue="システム"
        onAddTab={handleAddTab}
        showAddButton={true}
      />
    </div>
  );
}
