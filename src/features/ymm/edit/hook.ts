"use client";

import "@ant-design/v5-patch-for-react-19";
import { useState, useEffect } from "react";
import { HistoryItem, MangaInfo } from "./type";
import { fetchWikipediaInfoSafe } from "@/lib/api/wikipedia";
import { message } from "antd";

const HISTORY_KEY = "ymm_history";

// 履歴の初期化
const getInitialHistory = (): HistoryItem[] => {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(HISTORY_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
};

const useMangaSearch = () => {
  // 検索ワード
  const [input, setInput] = useState("");
  // 検索結果
  const [result, setResult] = useState<MangaInfo>({
    title: "",
    author: "",
    publisher: "",
    url: "",
    display: "",
  });
  // 履歴
  const [history, setHistory] = useState<HistoryItem[]>(getInitialHistory);
  // ローディング状態
  const [loading, setLoading] = useState(false);

  // 履歴が変わるたびにlocalStorageに保存
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  // 検索実行関数（引数でタイトルを受け取れるように）
  const handleSearch = async (searchTitle?: string) => {
    const keyword = (searchTitle ?? input).trim();
    if (!keyword) return;
    setLoading(true);
    try {
      const data = await fetchWikipediaInfoSafe(keyword);
      if (!data || !data.title) {
        message.error("該当する作品が見つかりませんでした");
        setLoading(false);
        return;
      }
      const display = `© ${data?.author} /「${data?.title}」/ ${data?.publisher}`;
      setResult({
        title: data.title ?? "",
        author: data.author ?? "",
        publisher: data.publisher ?? "",
        url: data.url ?? "",
        display,
      });
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.title !== keyword);
        const newHistory = [
          {
            id:
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : Date.now().toString(),
            title: keyword,
            author: data.author ?? "",
            publisher: data.publisher ?? "",
            url: data.url ?? "",
            display,
          },
          ...filtered,
        ];
        return newHistory.slice(0, 20);
      });
    } catch {
      message.error("Wikipedia情報の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  // クリップボードコピー関数
  const handleCopy = () => {
    if (result.display) {
      navigator.clipboard.writeText(result.display);
      message.success("著作権表記をコピーしました");
    }
  };

  // テーブル行クリック時のコピー＆検索処理
  const handleRowClick = (record: HistoryItem) => {
    if (record.display) {
      navigator.clipboard.writeText(record.display);
      message.success("著作権表記をコピーしました");
    }
    if (record.title) {
      handleSearch(record.title);
    }
  };

  return {
    input,
    setInput,
    result,
    history,
    loading,
    handleSearch,
    handleCopy,
    handleRowClick,
  };
};

export { useMangaSearch };
