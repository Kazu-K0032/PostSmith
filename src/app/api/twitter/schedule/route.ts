import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import { postTextToTwitter, postImageToTwitter } from "@/lib/api/twitter";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// 重複スケジュールを防ぐためのキャッシュ（メモリ内）
const scheduledPostsCache = new Map<string, number>();
const SCHEDULE_CACHE_CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24時間

// 定期的にキャッシュをクリーンアップ
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamp] of scheduledPostsCache.entries()) {
    if (now - timestamp > SCHEDULE_CACHE_CLEANUP_INTERVAL) {
      scheduledPostsCache.delete(key);
    }
  }
}, SCHEDULE_CACHE_CLEANUP_INTERVAL);

// スケジュール投稿のハッシュを生成
function generateScheduleHash(
  text: string,
  tags: string[],
  images: string[],
  scheduledAt: string,
): string {
  const content = JSON.stringify({ text, tags, images, scheduledAt });
  return crypto.createHash("sha256").update(content).digest("hex");
}

// 重複スケジュールチェック
function isDuplicateSchedule(
  text: string,
  tags: string[],
  images: string[],
  scheduledAt: string,
): boolean {
  const hash = generateScheduleHash(text, tags, images, scheduledAt);
  const now = Date.now();

  // 過去1時間以内に同じスケジュールが設定されているかチェック
  if (scheduledPostsCache.has(hash)) {
    const lastScheduled = scheduledPostsCache.get(hash)!;
    if (now - lastScheduled < 60 * 60 * 1000) {
      // 1時間
      return true;
    }
  }

  // 新しいスケジュールとして記録
  scheduledPostsCache.set(hash, now);
  return false;
}

// Google Cloud認証トークンを取得する関数
async function getGoogleAccessToken(): Promise<string> {
  try {
    // Application Default Credentialsを使用してトークンを取得
    const response = await fetch(
      "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
      {
        headers: {
          "Metadata-Flavor": "Google",
        },
      },
    );

    if (response.ok) {
      const data = await response.json();
      return data.access_token;
    }
  } catch {
    // ローカル開発環境では正常な動作（メタデータサーバーにアクセスできない）
    console.log(
      "ローカル環境: メタデータサーバーにアクセスできません（正常な動作）",
    );
  }

  // ローカル開発環境の場合、gcloudコマンドからトークンを取得
  try {
    console.log("gcloud認証を使用してトークンを取得中...");

    // gcloudコマンドの存在チェック
    try {
      execSync("which gcloud", { encoding: "utf8" });
    } catch {
      console.error(
        "gcloudコマンドが見つかりません。Google Cloud SDKをインストールしてください。",
      );
      throw new Error("gcloudコマンドがインストールされていません");
    }

    const token = execSync("gcloud auth print-access-token", {
      encoding: "utf8",
    }).trim();
    console.log("gcloud認証でトークン取得成功");
    return token;
  } catch (error) {
    console.error("gcloud認証エラー:", error);
    if (
      error instanceof Error &&
      error.message.includes("gcloudコマンドがインストールされていません")
    ) {
      throw new Error(
        "Google Cloud SDKがインストールされていません。開発環境では 'gcloud auth login' を実行してください。",
      );
    }
    throw new Error(
      "Google Cloud認証に失敗しました。gcloud auth loginを実行してください。",
    );
  }
}

// 指定時刻まで待ってから投稿を実行する関数（開発環境用のフォールバック）
async function executeScheduledPost(
  text: string,
  tags: string[],
  images: string[],
  scheduledAt: string,
) {
  const scheduleTime = new Date(scheduledAt);
  const now = new Date();
  const waitTime = scheduleTime.getTime() - now.getTime();

  if (waitTime > 0) {
    console.log(`開発環境: ${waitTime}ms待機してから投稿を実行します`);
    await new Promise((resolve) => setTimeout(resolve, waitTime));
  }

  console.log(`開発環境: スケジュール投稿を実行 - ${text}`);

  if (images && images.length > 0) {
    await postImageToTwitter({
      text,
      images: images.map((img: string) => {
        // Base64画像データをFileオブジェクトに変換
        const byteCharacters = atob(img.split(",")[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new File([byteArray], "image.jpg", { type: "image/jpeg" });
      }),
      tags,
      scheduledAt,
    });
  } else {
    await postTextToTwitter({
      text,
      tags,
      scheduledAt,
    });
  }

  console.log("開発環境: スケジュール投稿完了");
}

export async function POST(request: NextRequest) {
  // 全体のタイムアウト設定
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 1分

  try {
    const body = await request.json();
    const { text, tags, images, scheduledAt } = body;

    // 必須フィールドの検証
    if (!text) {
      clearTimeout(timeoutId);
      return NextResponse.json({ error: "text は必須です" }, { status: 400 });
    }

    if (!scheduledAt) {
      clearTimeout(timeoutId);
      return NextResponse.json(
        { error: "scheduledAt は必須です" },
        { status: 400 },
      );
    }

    const scheduleTime = new Date(scheduledAt);
    const now = new Date();

    // 日付が有効かチェック
    if (isNaN(scheduleTime.getTime())) {
      clearTimeout(timeoutId);
      return NextResponse.json(
        { error: "無効な日付形式です" },
        { status: 400 },
      );
    }

    if (scheduleTime <= now) {
      clearTimeout(timeoutId);
      return NextResponse.json(
        { error: "スケジュール時刻は現在時刻より後である必要があります" },
        { status: 400 },
      );
    }

    // 重複スケジュールチェック
    const isDuplicate = isDuplicateSchedule(
      text,
      tags,
      images || [],
      scheduledAt,
    );
    console.log("重複チェック結果:", {
      text,
      tags,
      images,
      scheduledAt,
      isDuplicate,
    });

    if (isDuplicate) {
      clearTimeout(timeoutId);
      return NextResponse.json(
        { error: "このスケジュールは既に実行されています。" },
        { status: 409 },
      );
    }

    // Cloud Tasksを使用してスケジュール投稿を設定（推奨）
    try {
      const taskData = {
        text,
        tags,
        images: images || [],
        scheduledAt,
      };

      // Google Cloud認証トークンを取得（タイムアウト付き）
      const accessTokenController = new AbortController();
      const accessTokenTimeoutId = setTimeout(
        () => accessTokenController.abort(),
        30000,
      ); // 30秒

      let accessToken: string;
      try {
        accessToken = await getGoogleAccessToken();
        clearTimeout(accessTokenTimeoutId);
      } catch (error) {
        clearTimeout(accessTokenTimeoutId);
        throw error;
      }

      // ベースURLを正しく構築（重複スラッシュを避ける）
      const baseUrl = process.env.CLOUD_RUN_BASE_URL;
      if (!baseUrl) {
        return NextResponse.json(
          { error: "CLOUD_RUN_BASE_URL が未設定です" },
          { status: 400 },
        );
      }
      const executeUrl = `${baseUrl.replace(/\/$/, "")}/api/twitter/execute-scheduled`;

      // Cloud Tasks APIを呼び出してタスクを作成（タイムアウト付き）
      const tasksController = new AbortController();
      const tasksTimeoutId = setTimeout(() => tasksController.abort(), 30000); // 30秒

      try {
        // Cloud Run を非公開運用する場合に備え、OIDCトークン付与を環境変数で切替
        const invokerEmail =
          process.env.CLOUD_RUN_INVOKER_SA || process.env.SCHEDULER_INVOKER_SA;
        const oidcToken = invokerEmail
          ? { service_account_email: invokerEmail, audience: executeUrl }
          : undefined;

        const response = await fetch(
          `https://cloudtasks.googleapis.com/v2/projects/your-gcp-project-id/locations/asia-northeast1/queues/postsmith-service/tasks`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              task: {
                http_request: {
                  http_method: "POST",
                  url: executeUrl,
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: Buffer.from(JSON.stringify(taskData)).toString(
                    "base64",
                  ),
                  ...(oidcToken ? { oidc_token: oidcToken } : {}),
                },
                schedule_time: scheduleTime.toISOString(),
              },
            }),
            signal: tasksController.signal,
          },
        );

        clearTimeout(tasksTimeoutId);

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Cloud Tasks API エラー:", errorData);
          throw new Error("Cloud Tasks APIでエラーが発生しました");
        }

        const result = await response.json();

        console.log(`Cloud Tasks: スケジュール投稿を設定 - ${text}`);
        console.log(`実行時刻: ${scheduleTime.toLocaleString("ja-JP")}`);
        console.log(`タスクID: ${result.name}`);

        clearTimeout(timeoutId);
        return NextResponse.json({
          success: true,
          message: "スケジュール投稿を設定しました",
          taskId: result.name,
          scheduledAt: scheduleTime.toISOString(),
          executionTime: scheduleTime.toLocaleString("ja-JP"),
        });
      } catch (error) {
        clearTimeout(tasksTimeoutId);
        throw error;
      }
    } catch (cloudTasksError) {
      console.error("Cloud Tasks設定エラー:", cloudTasksError);

      // 開発環境でのフォールバック（setTimeout使用）
      if (process.env.NODE_ENV === "development") {
        console.log(
          `開発環境: Cloud Tasks失敗のためsetTimeoutでフォールバック - ${text}`,
        );

        // 非同期で投稿を実行（レスポンスは即座に返す）
        executeScheduledPost(text, tags || [], images || [], scheduledAt).catch(
          (error) => {
            console.error("開発環境での投稿エラー:", error);
          },
        );

        clearTimeout(timeoutId);

        // scheduleTimeが有効かチェック
        if (scheduleTime && !isNaN(scheduleTime.getTime())) {
          return NextResponse.json({
            success: true,
            message: "開発環境: setTimeoutでスケジュール投稿を設定しました",
            scheduledAt: scheduleTime.toISOString(),
            executionTime: scheduleTime.toLocaleString("ja-JP"),
            fallback: true,
          });
        } else {
          return NextResponse.json({
            success: true,
            message: "開発環境: setTimeoutでスケジュール投稿を設定しました",
            scheduledAt: scheduledAt,
            executionTime: new Date(scheduledAt).toLocaleString("ja-JP"),
            fallback: true,
          });
        }
      } else {
        // 本番環境ではCloud Tasksエラーをそのまま返す
        throw cloudTasksError;
      }
    }
  } catch (error) {
    clearTimeout(timeoutId);

    // タイムアウトエラーの特別処理
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        {
          success: false,
          error: "リクエストタイムアウト",
          message: "スケジュール設定がタイムアウトしました（1分）",
        },
        { status: 408 },
      );
    }

    console.error("スケジュール投稿エラー:", error);
    return NextResponse.json(
      { error: "スケジュール投稿の設定に失敗しました" },
      { status: 500 },
    );
  }
}
