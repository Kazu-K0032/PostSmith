"use client";

import { Modal, Input, message } from "antd";
import useAuth from "@/hooks/auth/useAuth";
import useChangePasswordModal from "./useChangePasswordModal";
import {
  errorValidation,
  successMessage,
} from "./ChangePasswordModal.constants";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const { changePassword } = useAuth();
  const {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    isLoading,
    setIsLoading,
    passwordError,
    setPasswordError,
    handleCancel,
  } = useChangePasswordModal({ isOpen, onClose });

  /**
   * パスワード変更
   * @returns void
   */
  const handleOk = async () => {
    setPasswordError("");

    // バリデーション
    if (!currentPassword) {
      setPasswordError(errorValidation.currentPassword);
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(errorValidation.newPassword);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(errorValidation.confirmPassword);
      return;
    }

    try {
      setIsLoading(true);
      await changePassword(currentPassword, newPassword);
      message.success(successMessage);
      onClose();
    } catch (error: unknown) {
      const errorMessage = (error as Error).message;
      if (
        errorMessage.includes("auth/wrong-password") ||
        errorMessage.includes("auth/invalid-credential") ||
        errorMessage.includes(errorValidation.wrongEmailOrPassword)
      ) {
        setPasswordError(errorValidation.wrongPassword);
      } else {
        setPasswordError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title="パスワード変更"
      open={isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="変更"
      cancelText="キャンセル"
      confirmLoading={isLoading}
    >
      {passwordError && (
        <div style={{ color: "red", marginBottom: 8 }}>{passwordError}</div>
      )}
      <Input.Password
        style={{ marginTop: 0 }}
        placeholder="現在のパスワード"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        disabled={isLoading}
      />
      {/* //TODO: パスワードリセット機能は後に実装する */}
      {/* <div style={{ margin: "8px 0" }}>
        <Link
          onClick={() => {
            message.info("パスワードリセット機能は準備中です");
          }}
        >
          パスワードをお忘れですか？
        </Link>
      </div> */}
      <Input.Password
        style={{ marginTop: 8 }}
        placeholder="新しいパスワード（6文字以上）"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        disabled={isLoading}
      />
      <Input.Password
        style={{ marginTop: 8 }}
        placeholder="パスワードを確認"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        disabled={isLoading}
      />
    </Modal>
  );
}
