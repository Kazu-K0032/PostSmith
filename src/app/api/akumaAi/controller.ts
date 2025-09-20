import { NextRequest, NextResponse } from "next/server";
import { FetchJobInfoRequest } from "./types";
import { fetchJobInfo } from "./service/akumaAiService";
import { BaseController } from "../_server/utils/controller-base";
import {
  validateRequiredString,
  validateUrl,
} from "../_server/helpers/validation";

/**
 * AkumaAI API コントローラー
 * リクエストのバリデーションとレスポンスの整形を担当
 */
class AkumaAiController extends BaseController {
  /**
   * ジョブ情報を取得する
   * @param req NextRequest
   * @returns NextResponse
   */
  static async getJobInfo(req: NextRequest): Promise<NextResponse> {
    return BaseController.handlePublicRequestStatic(req, async () => {
      // リクエストボディを解析
      const body: FetchJobInfoRequest = await req.json();

      // バリデーション
      const jobUrlError = validateRequiredString(body.jobUrl, "ジョブURL");
      if (jobUrlError) {
        throw new Error(jobUrlError);
      }

      const urlError = validateUrl(body.jobUrl);
      if (urlError) {
        throw new Error(urlError);
      }

      // サービス層を呼び出し
      const result = await fetchJobInfo(body);

      return result;
    });
  }
}

export { AkumaAiController };
