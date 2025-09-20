"use client";

import { Typography } from "@/components/ui/typography";
import { Button } from "antd";
import { Upload, FileText } from "lucide-react";
import {
  AUTH_FILE_CREATION_LINK,
  AUTH_FILE,
} from "@/constants/settings.constants";
import { useAkumaAiSettings } from "./useAkumaAiSettings";
import CurrentAkumaAiFile from "./current-akuma-ai-file/CurrentAkumaAiFile";

interface AkumaAiSettingsProps {
  provider: string;
  tabId: string;
  tabColor?: string;
}

export default function AkumaAiSettings({
  provider,
  tabId,
  tabColor,
}: AkumaAiSettingsProps) {
  const {
    uploading,
    uploadSuccess,
    fileInputRef,
    currentFile,
    hasExistingFile,
    handleFileSelect,
  } = useAkumaAiSettings({ provider, tabId });

  /**
   * ファイル選択ボタンクリック時の処理
   */
  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * 認証ファイル作成ボタンクリック時の処理
   */
  const handleCreateStateFile = () => {
    // 認証ファイル作成の処理（外部リンクなど）
    window.open(AUTH_FILE_CREATION_LINK, "_blank");
  };

  return (
    <div className="mb-4">
      <Typography.h3 className="mb-2 text-sm font-medium">
        認証ファイル ({AUTH_FILE.format})
      </Typography.h3>

      {/* 現在のファイル表示 */}
      {currentFile && (
        <CurrentAkumaAiFile
          fileName={currentFile.fileName || "state.json"}
          fileSize={
            currentFile.fileContent
              ? new TextEncoder().encode(currentFile.fileContent).length
              : undefined
          }
          uploadDate={currentFile.updatedAt || currentFile.createdAt}
          tabColor={tabColor}
        />
      )}

      <div className="flex gap-2 items-center">
        <Button
          onClick={handleFileButtonClick}
          className="text-sm"
          icon={<Upload className="w-4 h-4" />}
          loading={uploading}
        >
          {hasExistingFile ? "ファイル変更" : "ファイル選択"}
        </Button>

        <Button
          onClick={handleCreateStateFile}
          className="text-sm"
          icon={<FileText className="w-4 h-4" />}
        >
          認証ファイルの作成
        </Button>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".json,application/json"
          className="hidden"
          style={{ display: "none" }}
        />
      </div>

      {/* アップロード中のファイル表示 */}
      {uploading && (
        <div className="mt-2 text-sm text-gray-600">
          ファイルを{hasExistingFile ? "更新" : "アップロード"}中...
        </div>
      )}

      {/* アップロード完了表示 */}
      {uploadSuccess && !uploading && (
        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-800">
              ✅ 認証ファイルを{hasExistingFile ? "更新" : "アップロード"}
              しました！
            </span>
          </div>
          <p className="mt-1 text-xs text-green-700">
            Secret
            Managerにも安全に保存されました。これでanirole.comのリンクから画像とタグ情報を取得できます。
          </p>
        </div>
      )}

      {/* 説明文 */}
      <div className="mt-2 text-xs text-gray-500">
        <p>• 認証ファイルは安全にSecret Managerに保存されます</p>
        <p>• 保存された認証情報はanirole.com APIへのアクセスに使用されます</p>
      </div>
    </div>
  );
}
