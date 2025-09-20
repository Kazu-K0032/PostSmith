"use client";

import { useState } from "react";
import { Modal, message } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import useAuth from "@/hooks/auth/useAuth";
import type { ProviderType } from "@/types/auth.types";

interface UnlinkProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  providerType: ProviderType;
  providerName: string;
}

export default function UnlinkProviderModal({
  isOpen,
  onClose,
  providerType,
  providerName,
}: UnlinkProviderModalProps) {
  const { user, unlinkProvider } = useAuth();
  const [isUnlinking, setIsUnlinking] = useState(false);

  /**
   * 連携解除処理
   * @returns void
   */
  const handleUnlink = async () => {
    if (!user) {
      message.error("ユーザーが認証されていません");
      return;
    }

    try {
      setIsUnlinking(true);
      await unlinkProvider(providerType);
      message.success(`${providerName}の連携を解除しました`);
      onClose();
    } catch (error: unknown) {
      message.error((error as Error).message);
    } finally {
      setIsUnlinking(false);
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ExclamationCircleOutlined
            style={{
              color: "#faad14",
              fontSize: "18px",
            }}
          />
          <span>{providerName}連携解除の確認</span>
        </div>
      }
      open={isOpen}
      onOk={handleUnlink}
      onCancel={onClose}
      okText="解除"
      cancelText="キャンセル"
      okType="danger"
      maskClosable={true}
      confirmLoading={isUnlinking}
    >
      <div style={{ padding: "16px 0" }}>
        <p style={{ marginBottom: "8px", fontSize: "14px" }}>
          {providerName}の連携を解除しますか？
        </p>
        <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
          解除後は、この方法でのログインができなくなります。
        </p>
      </div>
    </Modal>
  );
}
