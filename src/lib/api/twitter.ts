/**
 * Twitter投稿用のAPI通信関数
 */

import type { SelectedAuthTab } from "@/features/_shared/auth-selector/AuthSelector.type";

// 開発環境と本番環境でURLを切り替え
const getBaseUrl = () => {
  if (typeof window !== "undefined") {
    // ブラウザ環境（フロントエンド）
    return "";
  } else {
    // サーバー環境（バックエンド）
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    // 末尾のスラッシュを削除
    return baseUrl.replace(/\/$/, "");
  }
};

const TWITTER_POST_ENDPOINT = `${getBaseUrl()}/api/twitter/post`;
const TWITTER_SCHEDULE_ENDPOINT = `${getBaseUrl()}/api/twitter/schedule`;

// テキストのみの投稿
export interface TwitterPostData {
  text: string;
  tags?: string[];
  scheduledAt?: string;
  selectedAuthTabs?: SelectedAuthTab[];
}

// 画像付きの投稿
export interface TwitterPostWithImageData {
  text: string;
  images: (File | string)[]; // FileまたはBase64文字列に対応
  tags?: string[];
  scheduledAt?: string;
  selectedAuthTabs?: SelectedAuthTab[];
}

// スケジュール投稿
interface TwitterScheduleData {
  text: string;
  tags?: string[];
  images?: string[]; // Base64画像データ
  scheduledAt: string;
}

// スケジュール投稿
export const scheduleTwitterPost = async (
  data: TwitterScheduleData,
): Promise<{ success: boolean; taskId?: string; message?: string }> => {
  // ローカル環境でのスケジュール投稿チェック
  if (typeof window !== "undefined") {
    // ブラウザ環境でのローカル環境チェック
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (isLocalhost) {
      throw new Error(
        "ローカルサーバーではスケジュール投稿を実行できません。本番環境でお試しください。",
      );
    }
  }

  const response = await fetch(TWITTER_SCHEDULE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "スケジュール投稿の設定に失敗しました");
  }

  return response.json();
};

// テキストのみの投稿
export const postTextToTwitter = async (
  data: TwitterPostData,
): Promise<{ success: boolean; tweetId?: string; message?: string }> => {
  try {
    // ローカル環境でスケジュール投稿が指定されている場合のチェック
    if (data.scheduledAt && typeof window !== "undefined") {
      // ブラウザ環境でのローカル環境チェック
      const isLocalhost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      if (isLocalhost) {
        throw new Error(
          "ローカルサーバーではスケジュール投稿を実行できません。本番環境でお試しください。",
        );
      }
    }

    const response = await fetch(TWITTER_POST_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "text",
        text: data.text,
        tags: data.tags,
        scheduledAt: data.scheduledAt,
        selectedAuthTabs: data.selectedAuthTabs,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("API error response:", text);
      throw new Error(text);
    }

    return response.json();
  } catch (error) {
    console.error("[postTextToTwitter] error:", error);
    throw error;
  }
};

// 画像付きの投稿
export const postImageToTwitter = async (
  data: TwitterPostWithImageData,
): Promise<{ success: boolean; tweetId?: string; message?: string }> => {
  // ローカル環境でスケジュール投稿が指定されている場合のチェック
  if (data.scheduledAt && typeof window !== "undefined") {
    // ブラウザ環境でのローカル環境チェック
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (isLocalhost) {
      throw new Error(
        "ローカルサーバーではスケジュール投稿を実行できません。本番環境でお試しください。",
      );
    }
  }

  // タイムアウト設定を追加（画像アップロードは時間がかかるため長め）
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000); // 120秒

  try {
    const formData = new FormData();
    formData.append("type", "image");
    formData.append("text", data.text);
    formData.append("scheduledAt", data.scheduledAt || "");

    if (data.tags) {
      formData.append("tags", JSON.stringify(data.tags));
    }

    if (data.selectedAuthTabs) {
      formData.append(
        "selectedAuthTabs",
        JSON.stringify(data.selectedAuthTabs),
      );
    }

    // 画像ファイルまたはBase64データを追加
    data.images.forEach((image) => {
      if (typeof image === "string") {
        // Base64データの場合
        formData.append(`images`, image);
      } else {
        // Fileオブジェクトの場合
        formData.append(`images`, image);
      }
    });

    const response = await fetch(TWITTER_POST_ENDPOINT, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const text = await response.text();
      console.error("API error response:", text); // ←ここでHTML内容を出力
      throw new Error(text);
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("画像アップロードがタイムアウトしました");
    }
    throw error;
  }
};

// 定期スケジュール（Cloud Scheduler 用）
export interface RecurringScheduleData {
  text: string;
  tags?: string[];
  images?: string[];
  frequency: "hourly" | "daily" | "weekly";
  time: string; // HH:MM（daily/weekly）、または mm（hourly）
  dayOfWeek?: string; // weekly の場合
}

export const scheduleRecurringPost = async (
  data: RecurringScheduleData,
): Promise<{ success: boolean; jobName?: string; message?: string }> => {
  // ローカル環境での定期スケジュール投稿チェック
  if (typeof window !== "undefined") {
    // ブラウザ環境でのローカル環境チェック
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (isLocalhost) {
      throw new Error(
        "ローカルサーバーでは定期スケジュール投稿を実行できません。本番環境でお試しください。",
      );
    }
  }

  const endpoint = `${getBaseUrl()}/api/twitter/recurring`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  // モックは明示フラグでのみ有効化（環境に依存せず同一挙動）
  if (process.env.NEXT_PUBLIC_USE_MOCK_SCHEDULER === "1") {
    headers["x-mock-scheduler"] = "1";
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "定期スケジュールの設定に失敗しました");
  }
  return response.json();
};
