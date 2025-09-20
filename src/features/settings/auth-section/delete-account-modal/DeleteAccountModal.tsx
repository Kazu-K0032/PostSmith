"use client";

import { Modal, message } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import useDeleteAccountModal from "./useDeleteAccountModal";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DeleteAccountModal({
  isOpen,
  onClose,
}: DeleteAccountModalProps) {
  const {
    isConfirmModalVisible,
    isFinalConfirmVisible,
    isDeleting,
    handleFirstConfirm,
    handleFinalConfirm,
    handleCancel,
  } = useDeleteAccountModal({ isOpen, onClose });

  /**
   * 最初の削除確認（メッセージ表示付き）
   * @returns void
   */
  const handleFirstConfirmWithMessage = () => {
    handleFirstConfirm();
  };

  /**
   * 最終削除確認（メッセージ表示付き）
   * @returns void
   */
  const handleFinalConfirmWithMessage = async () => {
    try {
      await handleFinalConfirm();
      message.success("アカウントを削除しました");
    } catch (error: unknown) {
      message.error((error as Error).message);
    }
  };

  return (
    <>
      {/* 最初の確認ダイアログ */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ExclamationCircleOutlined
              style={{
                color: "#faad14",
                fontSize: "18px",
              }}
            />
            <span>アカウント削除の確認</span>
          </div>
        }
        open={isConfirmModalVisible}
        onOk={handleFirstConfirmWithMessage}
        onCancel={handleCancel}
        okText="削除"
        cancelText="キャンセル"
        okType="danger"
        maskClosable={true}
      >
        <div style={{ padding: "16px 0" }}>
          <p style={{ marginBottom: "8px", fontSize: "14px" }}>
            アカウントを削除しますか？
          </p>
          <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
            この操作は取り消せません。
          </p>
        </div>
      </Modal>

      {/* 最終確認ダイアログ */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ExclamationCircleOutlined
              style={{
                color: "#ff4d4f",
                fontSize: "18px",
              }}
            />
            <span>最終確認</span>
          </div>
        }
        open={isFinalConfirmVisible}
        onOk={handleFinalConfirmWithMessage}
        onCancel={handleCancel}
        okText="本当に削除する"
        cancelText="キャンセル"
        okType="danger"
        maskClosable={true}
        confirmLoading={isDeleting}
      >
        <div style={{ padding: "16px 0" }}>
          <p
            style={{
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "bold",
            }}
          >
            本当にアカウントを削除しますか？
          </p>
          <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
            この操作を実行すると、アカウントとすべてのデータが完全に削除され、復元することはできません。
          </p>
        </div>
      </Modal>
    </>
  );
}
