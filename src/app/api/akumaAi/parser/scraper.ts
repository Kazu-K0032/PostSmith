import { Page } from "playwright";
import { URL } from "url";
import { SELECTORS } from "./selectors";

/**
 * ページから画像 URL と説明文を抽出する
 * @param page Playwright の Page
 */
const scrapeJobInfo = async (
  page: Page,
): Promise<{ imageUrl: string; description: string }> => {
  try {
    // page.title()でページのタイトルを取得
    console.log("🔍 ページのタイトル:", await page.title());

    // 画像 URL の取得
    console.log("🖼️ 画像セレクターを待機中...");

    // 複数のセレクターを試す
    const imageSelectors = [
      "main img",
      "img[alt*='Character']",
      "img[alt*='Job']",
      ".job-image img",
      ".character-image img",
      "img[src*='image']",
    ];

    let imgUrl = "";

    for (const selector of imageSelectors) {
      try {
        console.log(`🔍 セレクター試行中: ${selector}`);
        await page.waitForSelector(selector, { timeout: 5000 });
        imgUrl = (await page.getAttribute(selector, "src")) || "";
        console.log(`✅ セレクター成功: ${selector}`);
        break;
      } catch {
        console.log(`❌ セレクター失敗: ${selector}`);
        continue;
      }
    }

    if (!imgUrl) {
      console.log(
        "⚠️ 画像が見つからないため、ページのスクリーンショットを取得",
      );
      // デバッグ用にスクリーンショットを保存
      await page.screenshot({ path: "/tmp/debug_screenshot.png" });
      console.log(
        "📸 デバッグスクリーンショット保存: /tmp/debug_screenshot.png",
      );
    }

    console.log("🖼️ 取得した画像URL:", imgUrl);

    // Next.js 画像最適化経由ならクエリから本来の URL を取り出す
    if (imgUrl.startsWith("/_next/image")) {
      // 文字列が指定のパターンで始まるかチェック
      // 相対URLを絶対URLに変換
      const full = new URL(imgUrl, "https://akuma.ai").toString();
      // URLのクエリパラメータを取得
      const params = new URL(full).searchParams;
      // urlパラメータの値を取得、なければ元のURLを使用
      imgUrl = params.get("url") || full;
      console.log("🖼️ 変換後の画像URL:", imgUrl);
    } else if (imgUrl.startsWith("/")) {
      // 文字列が/で始まるかチェック
      // 相対パスを絶対URLに変換
      imgUrl = new URL(imgUrl, "https://akuma.ai").toString();
      console.log("🖼️ 相対パス変換後の画像URL:", imgUrl);
    }

    // 説明文の取得
    console.log("📝 説明文セレクターを待機中...");

    // より具体的なセレクターでタグ情報を取得
    let description = "";

    try {
      // 複数のセレクターを試す
      const selectors = [
        SELECTORS.jobTags,
        SELECTORS.jobDescription,
        "main p",
        "main div",
        ".job-description",
        ".character-description",
        "[data-testid='job-description']",
        ".description",
      ];

      for (const selector of selectors) {
        const elements = await page.$$(selector);
        console.log(
          `📝 セレクター "${selector}" で見つかった要素数: ${elements.length}`,
        );

        // 各要素のテキストを確認
        for (let i = 0; i < elements.length; i++) {
          const text = await elements[i].innerText();
          console.log(`📝 要素${i + 1}のテキスト: "${text}"`);

          // タグ情報らしい文字列（カンマ区切りで長い文字列）を探す
          if (
            text.includes("、") &&
            text.length > 20 &&
            !text.includes("{") &&
            !text.includes("}")
          ) {
            description = text.trim();
            console.log(`📝 タグ情報として選択: "${description}"`);
            break;
          }
        }

        if (description) break;
      }
    } catch {
      console.log("📝 セレクターでの取得に失敗、フォールバック処理を実行");
    }

    if (!description) {
      // 説明文が空かどうかチェック
      console.log("📝 説明文が空のため、main内のテキストから探します...");
      // 補完: main 内のテキストから探す
      const lines = (await page.innerText("main"))
        // main要素のテキスト内容を取得
        .split("\n") // 改行で文字列を分割して配列に変換
        .map((l) => l.trim()) // 各要素の前後の空白を削除
        .filter((l) => l.length > 0);
      console.log("📝 main内のテキスト行:", lines);

      // タグ情報らしい文字列を探す（カンマ区切りで長い文字列）
      for (const line of lines) {
        if (
          line.includes("、") &&
          line.length > 20 &&
          !line.includes("{") &&
          !line.includes("}")
        ) {
          description = line;
          console.log("📝 フォールバックで取得した説明文:", description);
          break;
        }
      }
    }

    if (!description) {
      // 説明文が空かどうかチェック
      console.warn("⚠️ 説明文を取得できませんでした");
      description = ""; // 空文字列を設定
    }

    return { imageUrl: imgUrl, description };
  } catch (error) {
    // エラーをキャッチ
    console.error("scrapeJobInfo エラー:", error);
    throw error;
  }
};
export { scrapeJobInfo };
