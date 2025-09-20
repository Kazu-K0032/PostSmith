import { Layout, Menu, Button } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import type { ContentKey } from "@/constants/global";
import { menuItems } from "./DashboardSidebar.constants";
import useDashboardSidebar from "./useDashboardSidebar";

const { Sider } = Layout;

interface DashboardSidebarProps {
  collapsed?: boolean; // サイドバーの開閉状態
  onCollapse?: (collapsed: boolean) => void; // サイドバーの開閉状態を変更するためのコールバック関数
}

export default function DashboardSidebar({
  collapsed: externalCollapsed,
  onCollapse,
}: DashboardSidebarProps) {
  const { isCollapsed, selectedKey, handleMenuClick, handleCollapse } =
    useDashboardSidebar({
      externalCollapsed,
      onCollapse,
    });

  return (
    <Sider
      collapsed={isCollapsed}
      trigger={null}
      width={220}
      collapsedWidth={80}
      className="!bg-slate-900 fixed left-0 top-0 bottom-0 flex flex-col p-0 z-50"
    >
      <div className="flex flex-col h-full">
        <div className="sticky top-0 z-20 bg-slate-900 pt-8">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={({ key }) => handleMenuClick(key as ContentKey)}
            className="!bg-slate-900 !text-white border-r-0 text-main-style"
            items={menuItems}
          />
        </div>

        {/* ラベルとアイコンの間のスペース */}
        <div className="flex-1 overflow-auto"></div>

        {/* 下部：折りたたみボタンを常に固定 */}
        <div className="sticky bottom-0 z-20 bg-[#08213A] p-2 text-center">
          <Button
            type="text"
            icon={isCollapsed ? <RightOutlined /> : <LeftOutlined />}
            onClick={handleCollapse}
            aria-label="サイドバーの折りたみボタン"
            className="!text-white"
          />
        </div>
      </div>
    </Sider>
  );
}
