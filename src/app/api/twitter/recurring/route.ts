import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";

// Cloud Scheduler 経由でCloud Tasksへ繋ぐAPI
// アクセストークン取得は Cloud Run のメタデータ → gcloud の順でフォールバック
async function getGoogleAccessToken(): Promise<string> {
  // 1) Cloud Run / GCE のメタデータサーバー（本番）
  try {
    const response = await fetch(
      "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
      { headers: { "Metadata-Flavor": "Google" } },
    );
    if (response.ok) {
      const data = await response.json();
      if (data?.access_token) return data.access_token as string;
    }
  } catch {
    // 続行（ローカルでは到達しないのが正常）
  }

  // 2) ローカル: gcloud 認証（開発者環境）
  try {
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
    if (token) return token;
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
  }

  throw new Error(
    "GCP アクセストークン取得に失敗しました。開発環境では 'gcloud auth login' を実行してください。",
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      text,
      tags = [],
      images = [],
      frequency,
      time,
      dayOfWeek,
    } = body ?? {};

    if (!text || !frequency || !time) {
      return NextResponse.json(
        { error: "必須項目が不足しています" },
        { status: 400 },
      );
    }

    // モックモード（ローカル開発用）
    // ヘッダー `x-mock-scheduler: 1` または環境変数 `MOCK_SCHEDULER=1` で外部API呼び出しをスキップ
    const isMock =
      process.env.MOCK_SCHEDULER === "1" ||
      request.headers.get("x-mock-scheduler") === "1";
    if (isMock) {
      return NextResponse.json({
        success: true,
        jobName: `mock-${Date.now()}`,
      });
    }

    // 設定値からcronを生成
    // hourly: 0 * * * * （例: 毎時00分）→ 分をtime(mm)に設定
    // daily: m h * * * （例: 毎日h時m分）
    // weekly: m h * * d （例: 毎週d曜日のh時m分）
    const [h, m] = time.includes(":")
      ? time.split(":").map((v: string) => parseInt(v, 10))
      : [0, parseInt(time, 10)];
    let cron: string;
    if (frequency === "hourly") {
      cron = `${m} * * * *`;
    } else if (frequency === "daily") {
      cron = `${m} ${h} * * *`;
    } else if (frequency === "weekly") {
      const map: Record<string, number> = {
        sunday: 0,
        monday: 1,
        tuesday: 2,
        wednesday: 3,
        thursday: 4,
        friday: 5,
        saturday: 6,
      };
      const d = map[(dayOfWeek || "monday").toLowerCase()] ?? 1;
      cron = `${m} ${h} * * ${d}`;
    } else {
      return NextResponse.json(
        { error: "frequency が不正です" },
        { status: 400 },
      );
    }

    // Cloud Run 実行エンドポイント（実行時はexecute-scheduledに委譲）
    const baseUrl = process.env.CLOUD_RUN_BASE_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { success: false, error: "CLOUD_RUN_BASE_URL が未設定です" },
        { status: 400 },
      );
    }
    const executeUrl = `${baseUrl.replace(/\/$/, "")}/api/twitter/execute-scheduled`;

    // Scheduler ジョブ作成（簡易実装: Google API 直叩き）
    const project = process.env.GCP_PROJECT_ID;
    const location = process.env.GCP_LOCATION || "asia-northeast1";

    // アクセストークン（ADC を使用）
    const accessToken = await getGoogleAccessToken();

    const schedulerUrl = `https://cloudscheduler.googleapis.com/v1/projects/${project}/locations/${location}/jobs`;

    const payload = Buffer.from(
      JSON.stringify({
        text,
        tags,
        images,
        scheduledAt: new Date().toISOString(),
      }),
    ).toString("base64");

    // Cloud Run を非公開で運用する場合に備え、OIDCトークン付与を環境変数で切替
    const invokerEmail =
      process.env.CLOUD_RUN_INVOKER_SA || process.env.SCHEDULER_INVOKER_SA;
    interface HttpTarget {
      uri: string;
      httpMethod: "POST" | "GET" | "PUT" | "DELETE" | "PATCH";
      headers?: Record<string, string>;
      body?: string;
      oidcToken?: { serviceAccountEmail: string };
    }
    const httpTarget: HttpTarget = {
      uri: executeUrl,
      httpMethod: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    };
    if (invokerEmail) {
      httpTarget.oidcToken = { serviceAccountEmail: invokerEmail };
    }

    const resp = await fetch(schedulerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        schedule: cron,
        timeZone: "Asia/Tokyo",
        httpTarget,
      }),
    });

    if (!resp.ok) {
      let detail: unknown = {};
      const text = await resp.text().catch(() => "");
      try {
        detail = JSON.parse(text);
      } catch {
        detail = { raw: text };
      }
      console.error("Cloud Scheduler作成に失敗:", resp.status, detail);
      return NextResponse.json(
        { success: false, error: "Cloud Scheduler作成に失敗", detail },
        { status: 500 },
      );
    }

    const result = await resp.json();
    return NextResponse.json({ success: true, jobName: result.name });
  } catch (error) {
    console.error("/api/twitter/recurring エラー:", error);
    return NextResponse.json(
      { success: false, error: "定期スケジュールAPIエラー" },
      { status: 500 },
    );
  }
}
