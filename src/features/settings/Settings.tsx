"use client";

import { Spin } from "antd";
import { Layout } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import AuthTabs from "./_shared/components/auth-tabs/AuthTabs";
import { AuthSection } from "./auth-section";
import { settingSections } from "./Settings.constants";
import { useSettings } from "./useSettings";
import useAuth from "@/hooks/auth/useAuth";

export default function Settings() {
  const { loading, isDataLoaded, isAuthReady } = useSettings();
  const { loading: authLoading, user } = useAuth();
  // 認証されていない場合
  if (!authLoading && !user) {
    return (
      <Layout.section className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Typography.h2 className="text-xl font-bold text-gray-800 mb-4">
            認証が必要です
          </Typography.h2>
          <Typography.p className="text-gray-600 mb-4">
            設定ページにアクセスするにはログインが必要です。
          </Typography.p>
          <Typography.p className="text-sm text-gray-500">
            自動的にログインページにリダイレクトされます...
          </Typography.p>
        </div>
      </Layout.section>
    );
  }

  // データが完全に取得されるまでローディング表示
  if (!isAuthReady || !isDataLoaded || loading || authLoading) {
    return (
      <Layout.section className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Spin size="large" />
          <Typography.p className="mt-4 text-gray-600">
            設定を読み込み中...
          </Typography.p>
        </div>
      </Layout.section>
    );
  }

  return (
    <Layout.section className="flex flex-col gap-8">
      {settingSections.map((section) => (
        <div key={section.id}>
          <Typography.h2 className="mb-2 text-lg font-bold">
            {section.title}
          </Typography.h2>
          <Card>
            <CardHeader>
              <CardTitle>{section.title}</CardTitle>
              <CardDescription>{section.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <AuthTabs
                apiKeyData={section.apiKeyData}
                settingType={section.title}
              />
            </CardContent>
          </Card>
        </div>
      ))}
      <AuthSection />
    </Layout.section>
  );
}
