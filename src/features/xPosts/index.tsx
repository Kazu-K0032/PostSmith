import { Tabs } from "antd";
import { FileImageOutlined, AndroidOutlined } from "@ant-design/icons";
import { Layout } from "@/components/ui/layout";
import TagFetchSection from "./tag-section/TagSection";
import BotPage from "../bot/Bot";

export default function XPosts() {
  /** @see https://ant.design/components/tabs Ant-Design Tabs */
  // タブレンダリング
  const defaultActiveKey = "aiIllustration";
  const renderContent = [
    {
      key: "aiIllustration",
      label: "AIイラスト",
      icon: <FileImageOutlined />,
      children: <TagFetchSection />,
    },
    {
      key: "bot",
      label: "Bot",
      icon: <AndroidOutlined />,
      children: <BotPage />,
    },
  ];

  return (
    <Layout.section className="flex flex-col gap-8">
      {/* 【タブ分け】コンテンツ */}
      <Tabs defaultActiveKey={defaultActiveKey} items={renderContent} />
    </Layout.section>
  );
}
