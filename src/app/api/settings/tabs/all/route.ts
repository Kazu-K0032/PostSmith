import { withAuth } from "@/lib/auth/withAuth";
import { TabRepository } from "../../../_server/repositories/tabRepository";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const tabRepository = new TabRepository();

export const GET = withAuth(async ({ user }) => {
  try {
    const allUserTabs = await prisma.apiTab.findMany({
      where: {
        section: {
          userId: user.userId,
        },
      },
      include: {
        section: true,
      },
      orderBy: { sortOrder: "asc" },
    });

    // プロバイダーごとにグループ化
    const groupedTabs: Record<string, unknown[]> = {};

    // プロバイダー名の正規化マッピング
    const providerMapping: Record<string, string> = {
      twitter: "X",
      OPENAI: "OPENAI",
      AKUMA_AI: "AKUMA_AI",
      X: "X",
    };

    // 非同期処理を適切に待つ
    for (const tab of allUserTabs) {
      const originalProvider = tab.section.provider;
      const normalizedProvider =
        providerMapping[originalProvider] || originalProvider;

      if (!groupedTabs[normalizedProvider]) {
        groupedTabs[normalizedProvider] = [];
      }

      try {
        // Secret Managerから値を取得
        const tabsWithSecrets = await tabRepository.getTabsBySectionId(
          tab.sectionId,
          user.firebaseUid,
        );
        const tabWithSecrets = tabsWithSecrets.find((t) => t.id === tab.id);

        if (tabWithSecrets) {
          (groupedTabs[normalizedProvider] as unknown[]).push(tabWithSecrets);
        } else {
          (groupedTabs[normalizedProvider] as unknown[]).push(tab);
        }
      } catch (error) {
        console.error(`Error getting secrets for tab ${tab.id}:`, error);
        // シークレット取得に失敗してもタブ自体は追加
        (groupedTabs[normalizedProvider] as unknown[]).push(tab);
      }
    }

    // 必要最低限の表示情報に加工（credentialFieldsのvalueを含める）
    const simplifiedTabs = {
      X:
        groupedTabs.X?.map((tab: unknown) => {
          const tabData = tab as {
            id: string;
            label: string;
            color: string;
            isActive: boolean;
            credentialFields?: Array<{
              fieldKey: string;
              value?: string;
              isSecret: boolean;
            }>;
          };

          return {
            id: tabData.id,
            label: tabData.label,
            color: tabData.color,
            isActive: tabData.isActive,
            credentialFields:
              tabData.credentialFields?.map((field) => ({
                fieldKey: field.fieldKey,
                value:
                  field.isSecret && field.value
                    ? field.value.substring(0, 4) +
                      "*".repeat(field.value.length - 8) +
                      field.value.substring(field.value.length - 4)
                    : field.value,
                isSecret: field.isSecret,
              })) || [],
          };
        }) || [],
      AKUMA_AI:
        groupedTabs.AKUMA_AI?.map((tab: unknown) => {
          const tabData = tab as {
            id: string;
            label: string;
            color: string;
            isActive: boolean;
            credentialFields?: Array<{
              fieldKey: string;
              value?: string;
              isSecret: boolean;
            }>;
          };

          return {
            id: tabData.id,
            label: tabData.label,
            color: tabData.color,
            isActive: tabData.isActive,
            credentialFields:
              tabData.credentialFields?.map((field) => ({
                fieldKey: field.fieldKey,
                value:
                  field.isSecret && field.value
                    ? field.value.substring(0, 4) +
                      "*".repeat(field.value.length - 8) +
                      field.value.substring(field.value.length - 4)
                    : field.value,
                isSecret: field.isSecret,
              })) || [],
          };
        }) || [],
      OPENAI:
        groupedTabs.OPENAI?.map((tab: unknown) => {
          const tabData = tab as {
            id: string;
            label: string;
            color: string;
            isActive: boolean;
            credentialFields?: Array<{
              fieldKey: string;
              value?: string;
              isSecret: boolean;
            }>;
          };

          return {
            id: tabData.id,
            label: tabData.label,
            color: tabData.color,
            isActive: tabData.isActive,
            credentialFields:
              tabData.credentialFields?.map((field) => ({
                fieldKey: field.fieldKey,
                value:
                  field.isSecret && field.value
                    ? field.value.substring(0, 4) +
                      "*".repeat(field.value.length - 8) +
                      field.value.substring(field.value.length - 4)
                    : field.value,
                isSecret: field.isSecret,
              })) || [],
          };
        }) || [],
    };

    const responseData = {
      success: true,
      data: simplifiedTabs,
    };

    return Response.json(responseData);
  } catch (error) {
    console.error("全タブ取得エラー:", error);
    return Response.json(
      { error: "タブの取得に失敗しました" },
      { status: 500 },
    );
  }
});
