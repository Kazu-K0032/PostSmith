import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  createSessionCookie,
  revokeUserSessions,
  setSessionCookie,
  verifySessionFromCookies,
} from "@/lib/firebase/session";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    let requestBody;
    try {
      const bodyText = await req.text();
      requestBody = JSON.parse(bodyText);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json(
        { error: "無効なJSON形式です" },
        { status: 400 },
      );
    }

    const { idToken } = requestBody as { idToken?: string };
    if (!idToken) {
      console.error("Missing idToken in request");
      return NextResponse.json({ error: "idTokenが必要です" }, { status: 400 });
    }

    const sessionCookie = await createSessionCookie(idToken);
    await setSessionCookie(sessionCookie);
    const response = NextResponse.json({ ok: true });

    return response;
  } catch (error) {
    console.error("Session creation failed:", error);

    // より詳細なエラー情報を返す（開発環境のみ）
    const errorMessage =
      process.env.NODE_ENV === "development"
        ? `セッションの作成に失敗しました: ${error instanceof Error ? error.message : String(error)}`
        : "セッションの作成に失敗しました";

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
  try {
    const decoded = await verifySessionFromCookies();
    if (!decoded) {
      return NextResponse.json({ authenticated: false });
    }
    return NextResponse.json({ authenticated: true, uid: decoded.uid });
  } catch (error) {
    console.error("Session verification error:", error);
    return NextResponse.json({
      authenticated: false,
      error: "セッション検証エラー",
    });
  }
}

export async function DELETE() {
  try {
    const decoded = await verifySessionFromCookies();
    if (decoded) {
      await revokeUserSessions(decoded.uid);
    }
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Session deletion failed:", error);
    return NextResponse.json(
      { error: "セッションの削除に失敗しました" },
      { status: 500 },
    );
  }
}
