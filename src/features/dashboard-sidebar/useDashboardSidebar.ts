import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  CONTENT_CONFIG,
  DEFAULT_PAGE_CONFIG,
  type ContentKey,
} from "@/constants/global";

interface UseDashboardSidebarProps {
  externalCollapsed?: boolean; // サイドバーの開閉状態
  onCollapse?: (collapsed: boolean) => void; // サイドバーの開閉状態を変更するためのコールバック関数
}

export default function useDashboardSidebar({
  externalCollapsed,
  onCollapse,
}: UseDashboardSidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  /**
   * 外部から制御される場合は外部の状態を使用、そうでなければ内部状態を使用
   * @returns サイドバーの開閉状態
   */
  const isCollapsed =
    externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  /**
   * パスから現在のキーを取得
   * @returns 現在のキー
   */
  const getCurrentKey = (): ContentKey => {
    if (pathname.includes(CONTENT_CONFIG.XPOST.path))
      return CONTENT_CONFIG.XPOST.key;
    if (pathname.includes(CONTENT_CONFIG.YMM.path))
      return CONTENT_CONFIG.YMM.key;
    if (pathname.includes(CONTENT_CONFIG.SUNO_AI.path))
      return CONTENT_CONFIG.SUNO_AI.key;
    if (pathname.includes(CONTENT_CONFIG.TRENDS.path))
      return CONTENT_CONFIG.TRENDS.key;
    if (pathname.includes(CONTENT_CONFIG.SETTINGS.path))
      return CONTENT_CONFIG.SETTINGS.key;
    return DEFAULT_PAGE_CONFIG.key; // デフォルト
  };
  const selectedKey = getCurrentKey();

  /**
   * メニュークリックハンドラー
   * @param key クリックされたメニューのキー
   */
  const handleMenuClick = (key: ContentKey) => {
    // CONTENT_CONFIGからパスを取得
    const contentConfig = Object.values(CONTENT_CONFIG).find(
      (config) => config.key === key,
    );
    if (contentConfig?.path) {
      router.push(contentConfig.path);
    }
  };

  /**
   * サイドバーの折りたみハンドラー
   */
  const handleCollapse = () => {
    const newCollapsed = !isCollapsed;
    if (onCollapse) {
      onCollapse(newCollapsed);
    } else {
      setInternalCollapsed(newCollapsed);
    }
  };

  return {
    isCollapsed,
    selectedKey,
    handleMenuClick,
    handleCollapse,
  };
}
