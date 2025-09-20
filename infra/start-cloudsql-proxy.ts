/**
 * Cloud SQL Proxy起動スクリプト
 *
 * このスクリプトは、Cloud SQL Proxyを起動してCloud SQLインスタンスへの
 * 安全な接続を提供します。
 *
 * 使用方法:
 *   npx ts-node infra/start-cloudsql-proxy.ts --use-gcloud
 *
 * 実行される処理:
 *   1. Cloud SQL Proxyのインストール確認
 *   2. インスタンス接続名の取得
 *   3. Cloud SQL Proxyの起動
 *
 * 前提条件:
 *   - Google Cloud CLIがインストールされていること
 *   - Cloud SQLインスタンスが作成されていること
 *   - 適切な権限を持つGoogle Cloudアカウントでログインしていること
 *
 * 注意事項:
 *   - このスクリプトはバックグラウンドでプロキシを起動します
 *   - プロキシを停止するには `pkill cloud_sql_proxy` を実行してください
 *
 * @author PostSmith Team
 * @version 1.0.0
 */

import { execSync, spawn } from "child_process";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { writeFileSync, unlinkSync, existsSync, readFileSync } from "fs";
import { config } from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface ProxyConfig {
  instanceConnectionName: string;
  port: number;
}

function getInstanceConnectionName(): string {
  try {
    // Terraformの出力からインスタンス接続名を取得
    const result = execSync("terraform output -raw instance_connection_name", {
      encoding: "utf8",
      cwd: join(__dirname, "../../infra"),
    });
    return result.trim();
  } catch {
    // Terraformの出力が見つからない場合、既存のインスタンスを使用
    console.log(
      "⚠️ Terraformの出力からインスタンス接続名を取得できませんでした",
    );
    console.log("💡 既存のCloud SQLインスタンスを使用します");

    // 既存のインスタンス名を構築
    const projectId =
      process.env.GOOGLE_CLOUD_PROJECT ||
      process.env.GCP_PROJECT_ID ||
      "your-gcp-project-id";
    const region = process.env.GCP_LOCATION || "asia-northeast1";
    const instanceName = "dev-postsmith-pg"; // 新しいインスタンス名

    const connectionName = `${projectId}:${region}:${instanceName}`;
    console.log(`📋 使用するインスタンス接続名: ${connectionName}`);

    return connectionName;
  }
}

function checkCloudSQLProxy(): boolean {
  try {
    execSync("cloud_sql_proxy --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function installCloudSQLProxy(): void {
  console.log("📦 Cloud SQL Proxyをインストール中...");

  try {
    // Linux用のインストール
    const downloadUrl =
      "https://dl.google.com/cloudsql/cloud_sql_proxy.linux.amd64";
    const proxyPath = join(__dirname, "cloud_sql_proxy");

    execSync(`curl -o ${proxyPath} ${downloadUrl}`, { stdio: "inherit" });
    execSync(`chmod +x ${proxyPath}`, { stdio: "inherit" });

    console.log("✅ Cloud SQL Proxyのインストールが完了しました");
  } catch (error) {
    console.error("❌ Cloud SQL Proxyのインストールに失敗しました:", error);
    console.log("💡 手動でインストールしてください:");
    console.log(
      "   https://cloud.google.com/sql/docs/postgres/connect-admin-proxy",
    );
    process.exit(1);
  }
}

function startCloudSQLProxy(config: ProxyConfig): void {
  console.log("🚀 Cloud SQL Proxyを起動中...");
  console.log(`インスタンス: ${config.instanceConnectionName}`);
  console.log(`ポート: ${config.port}`);

  // gcloud CLIの認証情報を使用するかどうかを確認
  const useGcloudAuth =
    process.argv.includes("--use-gcloud") || process.argv.includes("-g");

  if (useGcloudAuth) {
    console.log("🔐 gcloud CLIの認証情報を使用します");
    startWithGcloudAuth(config);
  } else {
    console.log("🔑 サービスアカウントの認証情報を使用します");
    startWithServiceAccount(config);
  }
}

function startWithGcloudAuth(config: ProxyConfig): void {
  const proxyPath = checkCloudSQLProxy()
    ? "cloud_sql_proxy"
    : join(__dirname, "cloud_sql_proxy");

  const args = [
    `-instances=${config.instanceConnectionName}=tcp:${config.port}`,
  ];

  console.log(`実行コマンド: ${proxyPath} ${args.join(" ")}`);

  const proxy = spawn(proxyPath, args, {
    stdio: "inherit",
    detached: false,
  });

  handleProxyProcess(proxy);
}

function startWithServiceAccount(config: ProxyConfig): void {
  // service-account-key.jsonから認証情報を取得
  const serviceAccountPath = process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_PATH;

  if (!serviceAccountPath) {
    throw new Error("GOOGLE_CLOUD_SERVICE_ACCOUNT_PATHが設定されていません");
  }

  try {
    const fullPath = serviceAccountPath.startsWith("./")
      ? join(process.cwd(), serviceAccountPath)
      : serviceAccountPath;

    const serviceAccountJson = readFileSync(fullPath, "utf8");
    const serviceAccount = JSON.parse(serviceAccountJson) as {
      project_id: string;
      private_key: string;
      client_email: string;
      private_key_id: string;
      client_id: string;
    };

    const credentials = {
      type: "service_account",
      project_id: serviceAccount.project_id,
      private_key_id: serviceAccount.private_key_id,
      private_key: serviceAccount.private_key,
      client_email: serviceAccount.client_email,
      client_id: serviceAccount.client_id,
      auth_uri: "https://accounts.google.com/o/oauth2/auth",
      token_uri: "https://oauth2.googleapis.com/token",
      auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
      client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${serviceAccount.client_email}`,
      universe_domain: "googleapis.com",
    };

    // 一時的な認証ファイルを作成（Cloud SQL Proxyの要求）
    const tempCredentialsPath = join(
      __dirname,
      "temp-cloudsql-credentials.json",
    );
    writeFileSync(tempCredentialsPath, JSON.stringify(credentials, null, 2));
    console.log("✅ 認証情報を一時ファイルに保存しました");

    const proxyPath = checkCloudSQLProxy()
      ? "cloud_sql_proxy"
      : join(__dirname, "cloud_sql_proxy");

    const args = [
      `-instances=${config.instanceConnectionName}=tcp:${config.port}`,
      `-credential_file=${tempCredentialsPath}`,
    ];

    console.log(`実行コマンド: ${proxyPath} ${args.join(" ")}`);

    const proxy = spawn(proxyPath, args, {
      stdio: "inherit",
      detached: false,
    });

    handleProxyProcess(proxy, tempCredentialsPath);
  } catch (error) {
    console.error("❌ 認証情報の取得に失敗しました:", error);
    console.log(
      "💡 gcloud CLIの認証情報を使用するには --use-gcloud オプションを使用してください",
    );
    process.exit(1);
  }
}

function handleProxyProcess(
  proxy: ReturnType<typeof spawn>,
  tempCredentialsPath?: string,
): void {
  // プロセス終了時に一時ファイルを削除
  const cleanup = () => {
    if (tempCredentialsPath) {
      try {
        unlinkSync(tempCredentialsPath);
        console.log("🧹 一時認証ファイルを削除しました");
      } catch {
        // ファイルが既に削除されている場合は無視
      }
    }
  };

  proxy.on("close", (code: number) => {
    console.log(`Cloud SQL Proxyが終了しました (コード: ${code})`);
    cleanup();
  });

  proxy.on("error", (error: Error) => {
    console.error("❌ Cloud SQL Proxyの起動に失敗しました:", error);
    cleanup();
    process.exit(1);
  });

  // プロセスが終了したときにプロキシも終了
  process.on("SIGINT", () => {
    console.log("\n🛑 Cloud SQL Proxyを停止中...");
    proxy.kill("SIGINT");
    cleanup();
    process.exit(0);
  });

  console.log("✅ Cloud SQL Proxyが起動しました");
  console.log(`📝 ローカル接続用の設定:`);
  console.log(`   ホスト: localhost`);
  console.log(`   ポート: 5433`);
  console.log(`   データベース: dev_postsmith`);
  console.log(`   ユーザー: dev_postsmith_user`);
  console.log(`   パスワード: [環境変数から取得]`);
  console.log("\n💡 プロキシを停止するには Ctrl+C を押してください");
}

function loadEnvironmentVariables(): void {
  // .env.developmentファイルを読み込み
  const envPath = join(__dirname, "../../.env.development");
  if (existsSync(envPath)) {
    config({ path: envPath });
    console.log("✅ .env.developmentファイルを読み込みました");
  } else {
    console.log("⚠️ .env.developmentファイルが見つかりません");
  }
}

function main(): void {
  console.log("🔧 Cloud SQL Proxy起動スクリプトを開始します...\n");

  // 環境変数の読み込み
  loadEnvironmentVariables();

  try {
    // Cloud SQL Proxyの確認・インストール
    if (!checkCloudSQLProxy()) {
      console.log("⚠️ Cloud SQL Proxyが見つかりません");
      installCloudSQLProxy();
    }

    // 設定の取得
    const instanceConnectionName = getInstanceConnectionName();
    const proxyConfig: ProxyConfig = {
      instanceConnectionName,
      port: 5433, // 別のポートを使用
    };

    console.log(`📋 設定情報:`);
    console.log(`  インスタンス接続名: ${proxyConfig.instanceConnectionName}`);
    console.log(`  ポート: ${proxyConfig.port}\n`);

    // Cloud SQL Proxyの起動
    startCloudSQLProxy(proxyConfig);
  } catch (error) {
    console.error("❌ スクリプトの実行に失敗しました:", error);
    process.exit(1);
  }
}

// メイン実行
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { getInstanceConnectionName, startCloudSQLProxy };
