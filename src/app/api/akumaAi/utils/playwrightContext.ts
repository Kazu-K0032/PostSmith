import { chromium, Browser, BrowserContext } from "playwright";
import fs from "fs";

const USER_AGENT = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
  "AppleWebKit/537.36 (KHTML, like Gecko)",
  "Chrome/115.0.0.0 Safari/537.36",
].join(" ");

/**
 * Playwright の Browser と Context を初期化して返す。
 * @param stateFilePath 既存の storageState
 * @param headless      ヘッドレスモード指定
 */
const getPlaywrightContext = async (
  stateFilePath?: string,
): Promise<{ browser: Browser; context: BrowserContext }> => {
  try {
    console.log("🚀 Playwrightブラウザを起動中...");
    console.log("📁 State file path:", stateFilePath);

    const browser = await chromium.launch({
      headless: true,
      executablePath: process.env.CHROME_BIN || undefined,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--disable-web-security",
        "--disable-extensions",
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-ipc-flooding-protection",
        "--disable-default-apps",
        "--disable-sync",
        "--disable-translate",
        "--disable-infobars",
        "--force-color-profile=srgb",
        "--metrics-recording-only",
        "--no-first-run",
        "--password-store=basic",
        "--use-mock-keychain",
        "--hide-scrollbars",
        "--mute-audio",
        "--window-size=1280,720",
        "--disable-blink-features=AutomationControlled",
      ],
    });

    console.log("✅ ブラウザ起動成功");

    const storage =
      stateFilePath && fs.existsSync(stateFilePath) ? stateFilePath : undefined;

    console.log("📄 Storage state:", storage ? "使用" : "未使用");

    const context = await browser.newContext({
      storageState: storage,
      userAgent: USER_AGENT,
      viewport: { width: 1280, height: 720 },
    });

    console.log("✅ コンテキスト作成成功");

    return { browser, context };
  } catch (error) {
    console.error("❌ Playwright初期化エラー:", error);
    throw new Error(
      `Playwrightの初期化に失敗しました: ${error instanceof Error ? error.message : "不明なエラー"}`,
    );
  }
};
export { getPlaywrightContext };
