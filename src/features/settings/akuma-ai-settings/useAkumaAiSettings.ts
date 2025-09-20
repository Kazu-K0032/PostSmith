import { useState, useRef, useCallback } from "react";
import { message } from "antd";
import useAuth from "@/hooks/auth/useAuth";
import { putSettings } from "@/lib/settings/client-settings";
import {
  AKUMA_AI_SERVICE_NAME,
  AUTH_FILE,
} from "@/constants/settings.constants";
import { API_CREDENTIAL_FILE_KIND } from "@/constants/prisma.constants";
import { CredentialFile } from "@/types/settings.types";
import { useSettings } from "../useSettings";
import {
  isJsonFile,
  isValidJsonContent,
  isAkumaAiAuthFile,
  createCredentialFile,
  readFileContent,
} from "./AkumaAiSettings.utils";

interface UseAkumaAiSettingsProps {
  provider: string;
  tabId: string;
}

export const useAkumaAiSettings = ({
  provider,
  tabId,
}: UseAkumaAiSettingsProps) => {
  const { user } = useAuth();
  const { apiSections, fetchSettings } = useSettings();
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 現在のタブのファイル情報を取得
  // プロバイダー名の正規化（AKUMA_AIとakumaAiの両方に対応）
  const normalizedProvider = provider === "akumaAi" ? "AKUMA_AI" : provider;
  const currentSection = apiSections.find(
    (s) => s.provider === normalizedProvider,
  );
  const currentTab = currentSection?.tabs.find((t) => t.id === tabId);
  const currentFile: CredentialFile | undefined =
    currentTab?.credentialFiles.find(
      (f) => f.fileKind === API_CREDENTIAL_FILE_KIND.AKUMA_STATE_JSON,
    );
  // ファイルが既にアップロードされているかどうか
  const hasExistingFile = !!currentFile;

  /**
   * ファイルをアップロード（既存タブに追加）
   * @param file ファイル
   * @returns 認証ファイル
   */
  const uploadFile = useCallback(
    async (file: File) => {
      if (!user) throw new Error("ユーザーが認証されていません");

      try {
        // ファイルの内容を読み取り
        const fileContent = await readFileContent(file);

        // ファイルからCredentialFileオブジェクトを生成
        const credentialFile = await createCredentialFile(file, fileContent);

        // 設定を保存（ファイル内容も含める）
        const idToken = await user.getIdToken();
        await putSettings(idToken, {
          tabId,
          credentialFields: [],
          credentialFiles: [{ ...credentialFile, fileContent }],
        });

        // 設定データを再取得
        await fetchSettings();

        // 即座にファイル内容を反映
        const updatedFile = { ...credentialFile, fileContent };
        return updatedFile;
      } catch (error) {
        console.error("ファイルアップロードエラー:", error);
        throw error;
      }
    },
    [user, tabId, fetchSettings],
  );

  /**
   * ファイルを更新
   * @param file ファイル
   * @returns 認証ファイル
   */
  const updateFile = useCallback(
    async (file: File) => {
      if (!user || !currentFile?.id)
        throw new Error("更新対象のファイルが見つかりません");

      try {
        // ファイルの内容を読み取り
        const fileContent = await readFileContent(file);

        // ファイルからCredentialFileオブジェクトを生成
        const credentialFile = await createCredentialFile(file, fileContent);

        // 設定を更新（ファイル内容も含める）
        const idToken = await user.getIdToken();
        await putSettings(idToken, {
          tabId,
          credentialFields: [],
          credentialFiles: [
            { ...credentialFile, id: currentFile.id, fileContent },
          ],
        });

        // 設定データを再取得
        await fetchSettings();

        // 即座にファイル内容を反映
        const updatedFile = {
          ...credentialFile,
          id: currentFile.id,
          fileContent,
        };
        return updatedFile;
      } catch (error) {
        console.error("ファイル更新エラー:", error);
        throw error;
      }
    },
    [user, currentFile?.id, tabId, fetchSettings],
  );

  /**
   * ファイル選択時の処理
   * @param event ファイル選択イベント
   */
  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // JSONファイルかチェック
    if (!isJsonFile(file)) {
      message.error(
        `❌ ${AUTH_FILE.format}ファイルを選択してください（現在のファイル: ${file.name}）`,
      );
      return;
    }

    try {
      setUploading(true);

      // ファイルの内容を読み取り
      const fileContent = await readFileContent(file);

      // JSONファイルの内容を検証
      if (!isValidJsonContent(fileContent)) {
        message.error(
          `❌ 無効な${AUTH_FILE.format}ファイルです（${file.name}）`,
        );
        return;
      }

      // anirole.comの認証ファイルかどうかをチェック
      const isAkumaAuthFile = await isAkumaAiAuthFile(file, fileContent);

      if (!isAkumaAuthFile) {
        message.error(
          `❌ ${AKUMA_AI_SERVICE_NAME}の認証ファイルではありません（${file.name}）。正しい${AUTH_FILE.format}ファイルを選択してください。`,
        );
        return;
      }

      // 既存ファイルがある場合は更新、ない場合は新規作成
      if (hasExistingFile) {
        await updateFile(file);
        message.success(
          `✅ 認証ファイル「${file.name}」を更新しました！Secret Managerにも安全に保存されました。`,
          5,
        );
      } else {
        await uploadFile(file);
        message.success(
          `✅ 認証ファイル「${file.name}」を保存しました！Secret Managerにも安全に保存されました。`,
          5,
        );
      }

      // アップロード成功フラグを設定
      setUploadSuccess(true);

      // ファイル入力フィールドをリセット
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // 3秒後に成功フラグをリセット
      setTimeout(() => {
        setUploadSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("ファイルアップロードエラー:", error);

      // より詳細なエラーメッセージを表示
      let errorMessage = "❌ ファイルのアップロードに失敗しました。";
      if (error instanceof Error) {
        if (error.message.includes("Secret Manager")) {
          errorMessage += " Secret Managerへの保存に失敗しました。";
        } else if (error.message.includes("設定")) {
          errorMessage += " 設定の保存に失敗しました。";
        } else {
          errorMessage += ` ${error.message}`;
        }
      }
      errorMessage += " もう一度お試しください。";

      message.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    uploadSuccess,
    fileInputRef,
    currentFile,
    hasExistingFile,
    handleFileSelect,
  };
};
