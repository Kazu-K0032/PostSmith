import { useState, useCallback } from "react";

export const useChangeColorModal = (
  updateTabColor: (tabId: string, color: string) => Promise<void>,
) => {
  const [colorModalVisible, setColorModalVisible] = useState(false);
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);

  // 色選択モーダルを開く
  const handleColorClick = useCallback((tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTabId(tabId);
    setColorModalVisible(true);
  }, []);

  // 色を選択
  const handleColorSelect = useCallback(
    async (color: string) => {
      if (selectedTabId) {
        await updateTabColor(selectedTabId, color);
        setColorModalVisible(false);
        setSelectedTabId(null);
      }
    },
    [selectedTabId, updateTabColor],
  );

  // モーダルを閉じる
  const handleCancel = useCallback(() => {
    setColorModalVisible(false);
    setSelectedTabId(null);
  }, []);

  return {
    colorModalVisible,
    handleColorClick,
    handleColorSelect,
    handleCancel,
  };
};
