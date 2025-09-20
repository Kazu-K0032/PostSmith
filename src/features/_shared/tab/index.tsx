import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TabProps } from "./type";

export default function Tab({
  tabs,
  defaultValue,
  onAddTab,
  showAddButton = false,
}: TabProps) {
  const defaultTabValue = defaultValue || tabs[0]?.title || "";

  return (
    <Tabs defaultValue={defaultTabValue} className="h-full">
      <TabsList className="flex gap-4" style={{ margin: "0 auto" }}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.title} value={tab.title}>
            {tab.icon}
            {tab.title}
          </TabsTrigger>
        ))}
        {showAddButton && onAddTab && (
          <Button
            variant="outline"
            size="sm"
            onClick={onAddTab}
            className="ml-2"
          >
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.title} value={tab.title} className="h-full">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
