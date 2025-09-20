"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/auth/useAuth";
import { DEFAULT_PAGE_CONFIG } from "@/constants/global";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace(DEFAULT_PAGE_CONFIG.path);
    }
  }, [user, loading, router]);

  // 認証チェック中はローディング表示
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <div>認証確認中...</div>
      </div>
    );
  }

  // 未認証ユーザーのみ認証ページを表示
  if (!user) {
    return <>{children}</>;
  }

  // 認証済みユーザーの場合は何も表示しない（リダイレクト中）
  return null;
}
