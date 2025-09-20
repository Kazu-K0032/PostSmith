import { NextRequest, NextResponse } from "next/server";
import { WikipediaRequest } from "./types";
import { fetchWikipediaInfo } from "./service/wikipediaService";
import { BaseController } from "../_server/utils/controller-base";
import { validateRequiredString } from "../_server/helpers/validation";

/**
 * Wikipedia API コントローラー
 * リクエストのバリデーションとレスポンスの整形を担当
 */
class WikipediaController extends BaseController {
  /**
   * 作品情報を取得する
   * @param req NextRequest
   * @returns NextResponse
   */
  static async getMangaInfo(req: NextRequest): Promise<NextResponse> {
    return BaseController.handlePublicRequestStatic(req, async () => {
      // リクエストボディを解析
      const body: WikipediaRequest = await req.json();

      // バリデーション
      const titleError = validateRequiredString(body.title, "タイトル");
      if (titleError) {
        throw new Error(titleError);
      }

      // サービス層を呼び出し
      const result = await fetchWikipediaInfo(body.title.trim());

      return result;
    });
  }
}

export { WikipediaController };
