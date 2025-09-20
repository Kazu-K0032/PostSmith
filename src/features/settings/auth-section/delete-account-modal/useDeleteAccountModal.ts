import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/auth/useAuth";
import { CONTENT_CONFIG } from "@/constants/global";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function useDeleteAccountModal({
  isOpen,
  onClose,
}: DeleteAccountModalProps) {
  const router = useRouter();
  const { deleteAccount } = useAuth();
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  const [isFinalConfirmVisible, setIsFinalConfirmVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  /**
   * モーダルが開かれた時に削除確認を表示
   * @returns void
   */
  useEffect(() => {
    if (isOpen) {
      setIsConfirmModalVisible(true);
      setIsFinalConfirmVisible(false);
    }
  }, [isOpen]);

  /**
   * アカウント削除処理
   * @returns void
   */
  const handleDeleteAccount = async () => {
    if (!deleteAccount) {
      throw new Error("アカウント削除機能が利用できません");
    }

    try {
      setIsDeleting(true);
      await deleteAccount();
      setIsConfirmModalVisible(false);
      setIsFinalConfirmVisible(false);
      onClose();
      router.push(CONTENT_CONFIG.LOGIN.path);
      return { success: true };
    } catch (error: unknown) {
      throw error;
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * 最初の削除確認
   * @returns void
   */
  const handleFirstConfirm = () => {
    setIsConfirmModalVisible(false);
    setIsFinalConfirmVisible(true);
  };

  /**
   * 最終削除確認
   * @returns void
   */
  const handleFinalConfirm = async () => {
    await handleDeleteAccount();
  };

  /**
   * キャンセル
   * @returns void
   */
  const handleCancel = () => {
    setIsConfirmModalVisible(false);
    setIsFinalConfirmVisible(false);
    onClose();
  };

  return {
    isConfirmModalVisible,
    isFinalConfirmVisible,
    isDeleting,
    handleFirstConfirm,
    handleFinalConfirm,
    handleCancel,
  };
}
