"use client";

import { useState } from "react";
import { Modal, Button, Space, message } from "antd";
import { useAuth } from "@/hooks/auth";
import { ExclamationCircleOutlined } from "@ant-design/icons";

interface LinkAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  password: string;
  onSuccess: () => void;
}

export default function LinkAccountModal({
  isOpen,
  onClose,
  email,
  password,
  onSuccess,
}: LinkAccountModalProps) {
  const { linkExistingAccountWithGoogle } = useAuth();
  const [isLinking, setIsLinking] = useState(false);

  const handleLinkAccount = async () => {
    try {
      setIsLinking(true);
      await linkExistingAccountWithGoogle(email, password);
      message.success("アカウントが正常に統合されました");
      onSuccess();
      onClose();
    } catch (error: unknown) {
      message.error((error as Error).message);
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <ExclamationCircleOutlined style={{ color: "#faad14" }} />
          <span>アカウント統合の確認</span>
        </Space>
      }
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          キャンセル
        </Button>,
        <Button
          key="link"
          type="primary"
          loading={isLinking}
          onClick={handleLinkAccount}
        >
          統合する
        </Button>,
      ]}
      width={500}
    >
      <div style={{ marginBottom: 16 }}>
        <p>
          このメールアドレス（<strong>{email}</strong>
          ）は既にGoogleアカウントで登録されています。
        </p>
        <p>アカウントを統合すると、以下のことが可能になります：</p>
        <ul style={{ marginLeft: 20, marginTop: 8 }}>
          <li>Googleアカウントとメール/パスワードの両方でログイン可能</li>
          <li>既存のデータは保持されます</li>
          <li>より安全で便利なログイン方法</li>
        </ul>
        <p style={{ marginTop: 16, color: "#666" }}>統合を実行しますか？</p>
      </div>
    </Modal>
  );
}
