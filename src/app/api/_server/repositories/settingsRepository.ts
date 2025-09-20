import { prisma } from "@/lib/prisma";
import { API_CREDENTIAL_FILE_KIND } from "@/constants/prisma.constants";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import {
  getMultipleFromSecretManager,
  saveToSecretManager,
} from "@/lib/secret-manager/shared";
import { generateUserSecretId } from "@/lib/secret-manager/secretManager.utils";

export interface CreateCredentialFieldData {
  fieldKey: string;
  secretId: string;
  isSecret: boolean;
  enabled?: boolean;
  value?: string;
}

export interface CreateCredentialFileData {
  fileKind: (typeof API_CREDENTIAL_FILE_KIND)[keyof typeof API_CREDENTIAL_FILE_KIND];
  secretId: string; // Secret ManagerのシークレットID
  fileName?: string; // アップロードされたファイルの実際の名前
  fileContent?: string; // ファイルの内容
}

export class SettingsRepository {
  /**
   * ユーザーの設定データを取得
   * @param firebaseUid Firebase UID
   * @returns ユーザーの設定データ
   */
  async getUserSettings(firebaseUid: string) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    const apiSections = await prisma.apiSection.findMany({
      where: { userId },
      include: {
        tabs: {
          include: {
            credentialFields: true,
            credentialFiles: true,
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    for (const section of apiSections) {
      for (const tab of section.tabs) {
        // 認証フィールドの値をSecret Managerから一括取得
        const enabledFields = tab.credentialFields.filter(
          (field) => field.enabled && field.secretId
        );

        if (enabledFields.length > 0) {
          const secretIds = enabledFields.map((field) => field.secretId!);
          const secretValues = await getMultipleFromSecretManager(
            userId,
            secretIds
          );

          // 取得した値をフィールドに設定
          for (const field of enabledFields) {
            const value = secretValues[field.secretId!];
            if (value) {
              Object.assign(field, { value });
            } else if (process.env.NODE_ENV === "development") {
              // 開発環境では、フィールドが有効であればデフォルト値を設定
              const mockValue = field.secretId!.includes("access-token")
                ? "dev_access_token_1234567890"
                : field.secretId!.includes("api-key")
                  ? "dev_api_key_1234567890"
                  : "dev_secret_abcdefghijklmnop";
              Object.assign(field, { value: mockValue });
            }
          }
        }

        // 認証ファイルの値をSecret Managerから一括取得
        if (tab.credentialFiles.length > 0) {
          const fileSecretIds = tab.credentialFiles.map(
            (file) => file.secretId
          );
          const fileContents = await getMultipleFromSecretManager(
            userId,
            fileSecretIds
          );

          // 取得した値をファイルに設定
          for (const file of tab.credentialFiles) {
            const content = fileContents[file.secretId];
            if (content) {
              Object.assign(file, { fileContent: content });
            }
          }
        }
      }
    }

    return apiSections;
  }

  /**
   * 認証フィールドを保存
   * @param tabId タブID
   * @param fieldData 認証フィールドデータ
   * @param firebaseUid ユーザーID
   * @returns 認証フィールド
   */
  async upsertCredentialField(
    tabId: string,
    fieldData: CreateCredentialFieldData,
    firebaseUid: string
  ) {
    // タブの所有者確認
    const isOwner = await this.verifyTabOwnership(tabId, firebaseUid);
    if (!isOwner) {
      throw new Error("このタブへのアクセス権限がありません");
    }

    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    // 有効化されている場合、Secret Managerに保存
    let finalSecretId = fieldData.secretId;
    if (fieldData.enabled && fieldData.value) {
      // 空のシークレットIDまたは古い形式の場合は新しいIDを生成
      if (
        !fieldData.secretId ||
        fieldData.secretId.trim() === "" ||
        fieldData.secretId.startsWith("u_cme6sg0s") ||
        fieldData.secretId.startsWith("migrated_")
      ) {
        finalSecretId = this.generateValidSecretId(userId, fieldData.fieldKey);
      } else {
        finalSecretId = this.generateValidSecretId(userId, fieldData.secretId);
      }

      await this.saveToSecretManager(userId, finalSecretId, fieldData.value);
    }

    return await prisma.apiCredentialField.upsert({
      where: {
        tabId_fieldKey: {
          tabId,
          fieldKey: fieldData.fieldKey,
        },
      },
      update: {
        secretId: finalSecretId,
        isSecret: fieldData.isSecret,
        enabled: fieldData.enabled ?? false,
      },
      create: {
        tabId,
        fieldKey: fieldData.fieldKey,
        secretId: finalSecretId,
        isSecret: fieldData.isSecret,
        enabled: fieldData.enabled ?? false,
      },
    });
  }

  /**
   * Secret Managerに認証情報を保存
   * @param userId ユーザーID
   * @param secretId シークレットID（既に有効な形式）
   * @param content 保存する内容
   */
  private async saveToSecretManager(
    userId: string,
    secretId: string,
    content: string
  ) {
    try {
      const success = await saveToSecretManager(secretId, content);
      if (!success) {
        throw new Error("Secret Managerへの保存に失敗しました");
      }
    } catch (error: unknown) {
      // より詳細なエラーメッセージを提供
      let errorMessage = "認証情報のSecret Manager保存に失敗しました";
      if (error instanceof Error) {
        errorMessage += `: ${error.message}`;
      }

      throw new Error(errorMessage);
    }
  }

  /**
   * Secret Managerの有効なシークレットIDを生成
   * @param userId ユーザーID
   * @param originalSecretId 元のシークレットID
   * @returns 有効なシークレットID
   */
  private generateValidSecretId(
    userId: string,
    originalSecretId: string
  ): string {
    // 既にuser_プレフィックスが付いている場合は、そのまま使用
    if (originalSecretId.startsWith(`user_`)) {
      return originalSecretId;
    }

    // 空文字列の場合は、フィールドキーをベースに生成
    if (!originalSecretId || originalSecretId.trim() === "") {
      const timestamp = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      return `user_${userId}_field_${timestamp}_${randomSuffix}`;
    }

    // 無効な文字を除去または置換
    const sanitized = originalSecretId
      .replace(/[^a-zA-Z0-9_]/g, "_") // 英数字とアンダースコア以外をアンダースコアに置換
      .replace(/_+/g, "_") // 連続するアンダースコアを1つに
      .replace(/^_|_$/g, ""); // 先頭と末尾のアンダースコアを除去

    // タイムスタンプとランダムサフィックスを追加して一意性を確保
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    return `user_${userId}_${sanitized}_${timestamp}_${randomSuffix}`;
  }

  /**
   * 簡単なハッシュ関数
   * @param str ハッシュ化する文字列
   * @returns ハッシュ値
   */
  private generateHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // 32ビット整数に変換
    }
    return Math.abs(hash).toString(36).substring(0, 6);
  }

  /**
   * 認証ファイルを保存
   * @param tabId タブID
   * @param fileData 認証ファイルデータ
   * @param firebaseUid ユーザーID
   * @returns 認証ファイル
   */
  async upsertCredentialFile(
    tabId: string,
    fileData: CreateCredentialFileData,
    firebaseUid: string
  ) {
    // タブの所有者確認
    const isOwner = await this.verifyTabOwnership(tabId, firebaseUid);
    if (!isOwner) {
      throw new Error("このタブへのアクセス権限がありません");
    }

    // userId を解決
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    // タブの存在確認（念のため）
    const tab = await prisma.apiTab.findFirst({ where: { id: tabId } });
    if (!tab) {
      throw new Error("タブが見つかりません");
    }

    // ファイル内容がある場合、Secret Managerに保存
    let finalSecretId = fileData.secretId;
    if (fileData.fileContent) {
      // AkumaAI の state.json は取得側が固定ID user_<userId>_akuma_state_json を参照するため、保存も固定IDに統一する
      if (fileData.fileKind === API_CREDENTIAL_FILE_KIND.AKUMA_STATE_JSON) {
        finalSecretId = generateUserSecretId(userId, "akuma_state_json");
      } else {
        finalSecretId = this.generateValidSecretId(userId, fileData.secretId);
      }

      await this.saveToSecretManager(
        userId,
        finalSecretId,
        fileData.fileContent
      );
    }

    // 既存の認証ファイルを確認
    const existingFile = await prisma.apiCredentialFile.findFirst({
      where: {
        tabId,
        fileKind: fileData.fileKind,
      },
    });

    if (existingFile) {
      // 既存ファイルがある場合は更新
      return await prisma.apiCredentialFile.update({
        where: { id: existingFile.id },
        data: {
          fileKind: fileData.fileKind,
          fileName: fileData.fileName,
          secretId: finalSecretId,
          updatedAt: new Date(),
        },
      });
    } else {
      // 新規作成
      return await prisma.apiCredentialFile.create({
        data: {
          tabId,
          fileKind: fileData.fileKind,
          fileName: fileData.fileName,
          secretId: finalSecretId,
        },
      });
    }
  }

  /**
   * タブが認証されたユーザーに属しているか確認
   * @param tabId タブID
   * @param firebaseUid ユーザーID
   * @returns タブが認証されたユーザーに属しているかどうか
   */
  private async verifyTabOwnership(
    tabId: string,
    firebaseUid: string
  ): Promise<boolean> {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    const tab = await prisma.apiTab.findFirst({
      where: {
        id: tabId,
        section: {
          userId: userId,
        },
      },
    });

    return tab !== null;
  }

  /**
   * タブの認証情報を取得
   * @param tabId タブID
   * @param firebaseUid ユーザーID
   * @returns タブの認証情報
   */
  async getTabCredentials(tabId: string, firebaseUid: string) {
    // タブの所有者確認
    const isOwner = await this.verifyTabOwnership(tabId, firebaseUid);
    if (!isOwner) {
      throw new Error("このタブへのアクセス権限がありません");
    }

    // タブの認証情報を取得
    const tab = await prisma.apiTab.findFirst({
      where: { id: tabId },
      include: {
        credentialFields: true,
        credentialFiles: true,
      },
    });

    if (!tab) {
      throw new Error("タブが見つかりません");
    }

    return {
      credentialFields: tab.credentialFields,
      credentialFiles: tab.credentialFiles,
    };
  }
}
