import { useState, useEffect } from "react";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function useChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  // パスワード変更用の状態
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // モーダルが閉じられた時にフォームをリセット
  useEffect(() => {
    if (!isOpen) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
      setIsLoading(false);
    }
  }, [isOpen]);

  // パスワード変更処理
  const handleCancel = () => {
    onClose();
  };

  return {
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
  };
}
