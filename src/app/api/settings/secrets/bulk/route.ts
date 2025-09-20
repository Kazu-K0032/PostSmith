import { withAuth } from "@/lib/auth/withAuth";
import { getMultipleFromSecretManager } from "@/lib/secret-manager/shared";

export const dynamic = "force-dynamic";

export const GET = withAuth(async ({ user, req }) => {
  const { searchParams } = new URL(req.url);
  const secretKeysParam = searchParams.get("secretKeys");

  if (!secretKeysParam) {
    return Response.json(
      { error: "secretKeys パラメータは必須です" },
      { status: 400 },
    );
  }

  try {
    const secretKeys = secretKeysParam.split(",").filter(Boolean);

    if (secretKeys.length === 0) {
      return Response.json(
        { error: "有効なsecretKeysが指定されていません" },
        { status: 400 },
      );
    }

    // 一括でシークレットを取得
    const secrets = await getMultipleFromSecretManager(user.userId, secretKeys);

    return Response.json({
      success: true,
      data: secrets,
    });
  } catch (error) {
    console.error("一括シークレット取得エラー:", error);
    return Response.json(
      { error: "シークレットの取得に失敗しました" },
      { status: 500 },
    );
  }
});
