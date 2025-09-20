"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Typography, Tabs, message } from "antd";
import useAuth from "@/hooks/auth/useAuth";
import { APP_NAME, DEFAULT_PAGE_CONFIG } from "@/constants/global";
import Loading from "@/components/ui/loading";
import LoginForm from "./login-form/LoginForm";
import SignUpForm from "./sign-up-form/SignUpForm";
import { tabList, successMessages } from "./AuthForms.constants";
import type { TabKey } from "./AuthForms.types";

const { Title } = Typography;

export default function AuthForms() {
  const router = useRouter();
  const [loginLoading, setLoginLoading] = useState(false);
  const [googleLoginLoading, setGoogleLoginLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>(tabList.login.key);
  const {
    user,
    login,
    loginWithGoogle,
    signup,
    signupWithGoogle,
    loading: authLoading,
  } = useAuth();

  // 無効なセッションをクリア
  useEffect(() => {
    const clearInvalidSession = async () => {
      try {
        await fetch("/api/auth/clear-session", { method: "POST" });
        sessionClearedRef.current = true;
      } catch (error) {
        console.error("Failed to clear invalid session:", error);
        sessionClearedRef.current = true;
      }
    };
    clearInvalidSession();
  }, []);

  // リダイレクト方式の復帰時に、自動でダッシュボードへ遷移
  const redirectedHandledRef = useRef(false);
  const sessionClearedRef = useRef(false);
  const isMountedRef = useRef(true);

  // コンポーネントのアンマウント時にフラグを設定
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (redirectedHandledRef.current || !isMountedRef.current) return;
    if (user && !authLoading && sessionClearedRef.current) {
      redirectedHandledRef.current = true;
      message.success(successMessages.loginSuccess);
      router.replace(DEFAULT_PAGE_CONFIG.path);
    }
  }, [user, authLoading, router]);

  /**
   * ログイン処理
   * @param values ログインフォームの入力値
   * @returns void
   */
  const handleLogin = async (values: { email: string; password: string }) => {
    setLoginLoading(true);
    try {
      await login(values.email, values.password);
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;
      message.error(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  /**
   * 新規登録処理
   * @param values 新規登録フォームの入力値
   * @returns void
   */
  const handleSignup = async (values: { email: string; password: string }) => {
    try {
      await signup(values.email, values.password);
      message.success(successMessages.signupSuccess);
      setActiveTab(tabList.login.key);
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;

      // Googleアカウントが既に存在する場合
      if (errorMessage.includes("Googleアカウントの方で既に登録されています")) {
        message.warning(
          "既存のGoogleアカウントが見つかりました。Googleアカウントでログインしてください。",
        );
        setActiveTab(tabList.login.key);
      } else {
        message.error(errorMessage);
      }
    }
  };

  /**
   * Googleログイン処理
   * @returns void
   */
  const handleGoogleLogin = async () => {
    setGoogleLoginLoading(true);
    try {
      await loginWithGoogle();
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;
      message.error(errorMessage);
    } finally {
      setGoogleLoginLoading(false);
    }
  };

  /**
   * Google新規登録処理
   * @returns void
   */
  const handleGoogleSignup = async () => {
    try {
      await signupWithGoogle();
      message.success(successMessages.signupSuccess);
      router.replace(DEFAULT_PAGE_CONFIG.path);
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;

      // 既存アカウントがある場合の特別な処理
      if (
        errorMessage.includes("メール/パスワードの方で既に登録されています")
      ) {
        message.warning(
          "既存のアカウントが見つかりました。ログイン後、Googleアカウントをリンクしてください。",
        );
        setActiveTab(tabList.login.key);
      } else {
        message.error(errorMessage);
      }
    }
  };

  /**
   * ローディング中
   * @returns void
   */
  if (authLoading) {
    return <Loading />;
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f0f2f5",
      }}
    >
      <Card style={{ width: 400 }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <Title level={2}>{APP_NAME}</Title>
        </div>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as TabKey)}
          items={[
            {
              key: tabList.login.key,
              label: tabList.login.label,
              children: (
                <LoginForm
                  loginLoading={loginLoading}
                  googleLoginLoading={googleLoginLoading}
                  onSubmit={handleLogin}
                  onGoogleLogin={handleGoogleLogin}
                />
              ),
            },
            {
              key: tabList.signup.key,
              label: tabList.signup.label,
              children: (
                <SignUpForm
                  loading={authLoading}
                  onSubmit={handleSignup}
                  onGoogleSignup={handleGoogleSignup}
                />
              ),
            },
          ]}
          centered
        />
      </Card>
    </div>
  );
}
