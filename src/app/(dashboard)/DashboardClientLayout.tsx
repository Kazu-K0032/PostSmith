"use client";

import React, { useState, useEffect } from "react";
import { Layout } from "antd";
import { useRouter } from "next/navigation";
import { DashboardSidebar } from "@/features/dashboard-sidebar";
import { TabsProvider } from "@/contexts/tabs-provider";
import useAuth from "@/hooks/auth/useAuth";
import { CONTENT_CONFIG } from "@/constants/global";

const { Content } = Layout;

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  // 認証状態の監視
  useEffect(() => {
    if (!loading && !user) {
      router.replace(CONTENT_CONFIG.LOGIN.path);
    }
  }, [user, loading, router]);

  /**
   * サイドバーの開閉ハンドラー
   * @param collapsed サイドバーの開閉状態
   */
  const handleCollapse = (collapsed: boolean): void => {
    setCollapsed(collapsed);
  };

  // 認証チェック中または未認証の場合はローディング表示
  if (loading || !user) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Layout>
          <Content style={{ margin: "0 16px" }}>
            <div
              style={{
                padding: 24,
                minHeight: 360,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <div>認証確認中...</div>
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <TabsProvider>
      <Layout style={{ minHeight: "100vh" }}>
        <DashboardSidebar collapsed={collapsed} onCollapse={handleCollapse} />
        <Layout>
          <Content style={{ margin: "0 16px" }}>
            <div style={{ padding: 24, minHeight: 360 }}>{children}</div>
          </Content>
        </Layout>
      </Layout>
    </TabsProvider>
  );
}
