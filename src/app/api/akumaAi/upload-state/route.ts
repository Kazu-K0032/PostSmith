import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { AKUMA_CONFIG } from "../config";

/**
 * Akuma AI upload-state API エントリーポイント
 * GET /api/akumaAi/upload-state
 */
export async function GET() {
  return NextResponse.json({
    message: "Akuma AI upload-state API is available",
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("stateFile") as File;

    if (!file) {
      return NextResponse.json(
        { error: "ファイルが選択されていません" },
        { status: 400 },
      );
    }

    // ファイルの内容を読み取り
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // ファイルを保存
    const uploadDir = path.dirname(AKUMA_CONFIG.STATE_FILE_PATH);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(AKUMA_CONFIG.STATE_FILE_PATH, buffer);

    return NextResponse.json({
      message: "state.jsonファイルが正常にアップロードされました",
      savedPath: AKUMA_CONFIG.STATE_FILE_PATH,
    });
  } catch (error) {
    console.error("ファイルアップロードエラー:", error);
    return NextResponse.json(
      { error: "ファイルのアップロードに失敗しました" },
      { status: 500 },
    );
  }
}
