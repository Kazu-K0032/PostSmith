"use client";

import { useState, useEffect } from "react";
import { Button, Space, Input, message, Spin } from "antd";
import { GoogleOutlined, MailOutlined } from "@ant-design/icons";
import { useAuth } from "@/hooks/auth";
import { Card, CardContent } from "@/components/ui/card";
import { AUTH_PROVIDER_TYPE } from "@/constants/auth.constants";
import { useSettings } from "../useSettings";
import { DeleteAccountModal } from "./delete-account-modal";
import { ChangePasswordModal } from "./change-password-modal";
import UnlinkProviderModal from "./unlink-provider-modal/UnlinkProviderModal";
import LinkAccountModal from "./link-account-modal/LinkAccountModal";

export default function AuthSection() {
  const { isAuthReady, isDataLoaded } = useSettings();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isChangeOpen, setIsChangeOpen] = useState(false);
  const [isUnlinkGoogleOpen, setIsUnlinkGoogleOpen] = useState(false);
  const [isUnlinkEmailOpen, setIsUnlinkEmailOpen] = useState(false);
  const [isLinkAccountOpen, setIsLinkAccountOpen] = useState(false);
  const {
    linkWithGoogle,
    linkWithEmailPassword,
    user,
    loading: authLoading,
    getSignInMethods,
    logoutWithRedirect,
  } = useAuth();

  // ログアウト状態管理
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    try {
      setIsLoggingOut(true);
      await logoutWithRedirect();
    } catch (error) {
      console.error("ログアウトエラー:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // ログアウト処理中は認証状態に関係なく、ログアウト中のUIを表示
  const isLoading = authLoading || isLoggingOut;

  // ログアウト処理中はユーザー情報を保持（認証済みのUIを維持するため）
  const [preservedUser, setPreservedUser] = useState(user);

  // ユーザー情報が更新されたら保持
  useEffect(() => {
    if (!isLoggingOut && user) {
      setPreservedUser(user);
    }
  }, [user, isLoggingOut]);

  // ログアウト処理中は保持されたユーザー情報を使用
  const displayUser = isLoggingOut ? preservedUser : user;

  const isGoogleLinked = Boolean(
    displayUser?.providerData?.some(
      (p) => p?.providerId === AUTH_PROVIDER_TYPE.GOOGLE,
    ),
  );
  const isPasswordLinked = Boolean(
    displayUser?.providerData?.some(
      (p) => p?.providerId === AUTH_PROVIDER_TYPE.EMAIL,
    ),
  );

  // 連携数を計算
  const linkedProviderCount =
    (isGoogleLinked ? 1 : 0) + (isPasswordLinked ? 1 : 0);
  const canUnlinkGoogle = isGoogleLinked && linkedProviderCount > 1;
  const canUnlinkEmail = isPasswordLinked && linkedProviderCount > 1;

  // Link: Google
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);

  // Link: Email/Password
  const [linkEmail, setLinkEmail] = useState("");
  const [linkPassword, setLinkPassword] = useState("");
  const [isLinkingEmail, setIsLinkingEmail] = useState(false);

  const handleLinkGoogle = async () => {
    try {
      setIsLinkingGoogle(true);
      await linkWithGoogle();
      message.success("Googleをアカウントにリンクしました");
    } catch (e: unknown) {
      message.error((e as Error).message);
    } finally {
      setIsLinkingGoogle(false);
    }
  };

  const handleLinkEmailPassword = async () => {
    if (!linkEmail || !linkPassword) {
      message.warning("メールアドレスとパスワードを入力してください");
      return;
    }
    try {
      setIsLinkingEmail(true);
      const methods = await getSignInMethods(linkEmail);
      if (methods.includes("password") && !isPasswordLinked) {
        message.error(
          "このメールアドレスは既に別のアカウントで使用されています。既存の方法でログイン後、こちらのアカウントにプロバイダをリンクしてください。",
        );
        return;
      }
      await linkWithEmailPassword(linkEmail, linkPassword);
      message.success("メール/パスワードをアカウントにリンクしました");
      setLinkEmail("");
      setLinkPassword("");
    } catch (e: unknown) {
      const errorMessage = (e as Error).message;

      // アカウント統合が必要な場合
      if (errorMessage.includes("アカウントを統合しますか？")) {
        setIsLinkAccountOpen(true);
      } else {
        message.error(errorMessage);
      }
    } finally {
      setIsLinkingEmail(false);
    }
  };

  const handleLinkAccountSuccess = () => {
    setLinkEmail("");
    setLinkPassword("");
  };

  // ローディング状態の判定
  const isDataLoading = !isAuthReady || !isDataLoaded || isLoading;

  return (
    <>
      {isDataLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <Spin size="large" />
            <p className="mt-2 text-gray-600">認証情報を読み込み中...</p>
          </div>
        </div>
      ) : (
        <div className="w-full p-4">
          {/* タイトルをカード外に配置 */}
          <div className="text-base font-semibold mb-2">アカウント設定</div>
          <Card className="w-full">
            <CardContent style={{ width: "60%" }}>
              <Space direction="vertical" size="large" className="w-full">
                {/* プロバイダ連携（リンク） */}
                <Space direction="vertical" className="w-full">
                  {/* Google 連携表示/操作 */}
                  {isGoogleLinked ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <GoogleOutlined
                          style={{ fontSize: 20, color: "#4285F4" }}
                        />
                        <span>Google 連携済み</span>
                      </div>
                      {canUnlinkGoogle && (
                        <Button
                          size="small"
                          danger
                          onClick={() => setIsUnlinkGoogleOpen(true)}
                          disabled={isLoading}
                        >
                          解除
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Button
                      onClick={handleLinkGoogle}
                      loading={isLinkingGoogle}
                      disabled={isLoading}
                      className="w-full"
                    >
                      Googleをリンク
                    </Button>
                  )}

                  {/* メール/パスワード 連携表示/操作 */}
                  {isPasswordLinked ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <MailOutlined style={{ fontSize: 20 }} />
                        <span>
                          {displayUser?.email
                            ? `${displayUser?.email} 連携済み`
                            : "メール連携済み"}
                        </span>
                      </div>
                      {canUnlinkEmail && (
                        <Button
                          size="small"
                          danger
                          onClick={() => setIsUnlinkEmailOpen(true)}
                          disabled={isLoading}
                        >
                          解除
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Space.Compact>
                      <Input
                        placeholder="メールアドレス"
                        value={linkEmail}
                        onChange={(e) => setLinkEmail(e.target.value)}
                        disabled={isLoading}
                      />
                      <Input.Password
                        placeholder="パスワード"
                        value={linkPassword}
                        onChange={(e) => setLinkPassword(e.target.value)}
                        disabled={isLoading}
                      />
                      <Button
                        type="primary"
                        loading={isLinkingEmail}
                        onClick={handleLinkEmailPassword}
                        disabled={isLoading}
                      >
                        連携
                      </Button>
                    </Space.Compact>
                  )}
                </Space>

                <Space
                  direction="vertical"
                  className="w-full"
                  style={{ alignItems: "flex-start" }}
                >
                  {isPasswordLinked && (
                    <Button
                      onClick={() => setIsChangeOpen(true)}
                      style={{ width: "100%", minWidth: 480 }}
                    >
                      パスワード変更
                    </Button>
                  )}
                  <Button
                    onClick={handleLogout}
                    loading={isLoggingOut}
                    style={{ width: "100%", minWidth: 480 }}
                  >
                    ログアウト
                  </Button>
                  <Button
                    type="primary"
                    danger
                    onClick={() => setIsDeleteOpen(true)}
                    style={{ width: "100%", minWidth: 480 }}
                  >
                    アカウント削除
                  </Button>
                </Space>

                {/* Modals */}
                <DeleteAccountModal
                  isOpen={isDeleteOpen}
                  onClose={() => setIsDeleteOpen(false)}
                />
                <ChangePasswordModal
                  isOpen={isChangeOpen}
                  onClose={() => setIsChangeOpen(false)}
                />
                <UnlinkProviderModal
                  isOpen={isUnlinkGoogleOpen}
                  onClose={() => setIsUnlinkGoogleOpen(false)}
                  providerType={AUTH_PROVIDER_TYPE.GOOGLE}
                  providerName="Google"
                />
                <UnlinkProviderModal
                  isOpen={isUnlinkEmailOpen}
                  onClose={() => setIsUnlinkEmailOpen(false)}
                  providerType={AUTH_PROVIDER_TYPE.EMAIL}
                  providerName="メール/パスワード"
                />
                <LinkAccountModal
                  isOpen={isLinkAccountOpen}
                  onClose={() => setIsLinkAccountOpen(false)}
                  email={linkEmail}
                  password={linkPassword}
                  onSuccess={handleLinkAccountSuccess}
                />
              </Space>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
