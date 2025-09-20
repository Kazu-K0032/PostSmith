import { prisma } from "@/lib/prisma";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import { getMultipleFromSecretManager } from "@/lib/secret-manager/shared";

export interface CreateTabData {
  sectionId: string;
  label: string;
  color?: string;
}

export interface UpdateTabData {
  label?: string;
  color?: string;
}

export class TabRepository {
  /**
   * セクションを取得または作成
   * @param firebaseUid ユーザーID
   * @param provider プロバイダー
   * @returns セクション
   */
  async getOrCreateSection(firebaseUid: string, provider: string) {
    const userId = await getUserIdFromFirebaseUid(firebaseUid);

    let apiSection = await prisma.apiSection.findUnique({
      where: {
        userId_provider: {
          userId,
          provider,
        },
      },
    });

    if (!apiSection) {
      apiSection = await prisma.apiSection.create({
        data: {
          userId,
          provider,
        },
      });
    }

    return apiSection;
  }

  /**
   * タブを作成
   * @param sectionId セクションID
   * @param tabData タブデータ
   * @returns 作成されたタブ
   */
  async createTab(sectionId: string, tabData: CreateTabData) {
    // 既存のタブ数を取得してソート順を決定
    const existingTabs = await prisma.apiTab.findMany({
      where: { sectionId },
      orderBy: { sortOrder: "desc" },
      take: 1,
    });

    const nextSortOrder =
      existingTabs.length > 0 ? existingTabs[0].sortOrder + 1 : 1;

    return await prisma.apiTab.create({
      data: {
        sectionId: tabData.sectionId,
        label: tabData.label,
        color: tabData.color,
        sortOrder: nextSortOrder,
      },
    });
  }

  /**
   * タブを更新
   * @param tabId タブID
   * @param tabData 更新データ
   * @returns 更新されたタブ
   */
  async updateTab(tabId: string, tabData: UpdateTabData) {
    return await prisma.apiTab.update({
      where: { id: tabId },
      data: {
        ...(tabData.label && { label: tabData.label }),
        ...(tabData.color && { color: tabData.color }),
        updatedAt: new Date(),
      },
    });
  }

  /**
   * タブを削除
   * @param tabId タブID
   * @returns 削除されたタブ
   */
  async deleteTab(tabId: string) {
    return await prisma.apiTab.delete({
      where: { id: tabId },
    });
  }

  /**
   * セクション内のタブ一覧を取得
   * @param sectionId セクションID
   * @param firebaseUid ユーザーID（Secret Manager取得用）
   * @returns タブ一覧
   */
  async getTabsBySectionId(sectionId: string, firebaseUid?: string) {
    const tabs = await prisma.apiTab.findMany({
      where: { sectionId },
      include: {
        credentialFields: true,
        credentialFiles: true,
      },
      orderBy: { sortOrder: "asc" },
    });

    // Secret Managerから値を一括取得する場合
    if (firebaseUid) {
      const userId = await getUserIdFromFirebaseUid(firebaseUid);

      // 全タブのシークレットIDを収集
      const allSecretIds: string[] = [];
      const secretIdMap = new Map<
        string,
        {
          type: "field" | "file";
          tab: (typeof tabs)[0];
          item:
            | (typeof tabs)[0]["credentialFields"][0]
            | (typeof tabs)[0]["credentialFiles"][0];
        }
      >();

      for (const tab of tabs) {
        // 認証フィールドのシークレットIDを収集
        for (const field of tab.credentialFields) {
          if (field.enabled && field.secretId) {
            allSecretIds.push(field.secretId);
            secretIdMap.set(field.secretId, {
              type: "field",
              tab,
              item: field,
            });
          }
        }

        // 認証ファイルのシークレットIDを収集
        for (const file of tab.credentialFiles) {
          allSecretIds.push(file.secretId);
          secretIdMap.set(file.secretId, { type: "file", tab, item: file });
        }
      }

      // 一括でシークレットを取得
      if (allSecretIds.length > 0) {
        const secretValues = await getMultipleFromSecretManager(
          userId,
          allSecretIds,
        );

        // 取得した値を各アイテムに設定
        for (const [secretId, value] of Object.entries(secretValues)) {
          const itemInfo = secretIdMap.get(secretId);
          if (itemInfo && value) {
            if (itemInfo.type === "field") {
              Object.assign(itemInfo.item, { value });
            } else if (itemInfo.type === "file") {
              Object.assign(itemInfo.item, { fileContent: value });
            }
          }
        }
      }
    }

    return tabs;
  }

  /**
   * タブが認証されたユーザーに属しているか確認
   * @param tabId タブID
   * @param firebaseUid ユーザーID
   * @returns タブが認証されたユーザーに属しているかどうか
   */
  async verifyTabOwnership(
    tabId: string,
    firebaseUid: string,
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
}
