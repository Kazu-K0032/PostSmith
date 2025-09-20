"use client";

import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PLACEHOLDER_TEXTS } from "@/constants/global";
import { config } from "@/constants/config";
import { MOCK_SUNO_AI_RESPONSE_URL_LIST } from "@/mocks/mockLyrics";
import createEmptyTxtFile from "@/mocks/utils/createEmptyTxtFile";

const SongProcessing = () => {
  const [link, setLink] = useState(MOCK_SUNO_AI_RESPONSE_URL_LIST[0]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [isFading, setIsFading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ファイル選択処理
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  // 画像選択処理
  const handleImageSelectClick = () => {
    fileInputRef.current?.click();
  };

  // 処理開始処理
  const handleProcessClick = () => {
    try {
      createEmptyTxtFile();
      setMessage({
        text: config.messages.success.PROCESSING_COMPLETE,
        type: "success",
      });
    } catch (error) {
      console.error("ファイル作成に失敗しました:", error);
      setMessage({
        text: config.messages.error.PROCESSING_FAILED,
        type: "error",
      });
    }
  };

  // メッセージのフェードアウト処理
  useEffect(() => {
    if (!message) {
      return;
    }

    setIsFading(false);

    const fadeOutTimer = setTimeout(() => {
      setIsFading(true);
    }, 5000);

    const removeTimer = setTimeout(() => {
      setMessage(null);
    }, 5500);

    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(removeTimer);
    };
  }, [message]);

  return (
    <>
      <Layout.section>
        <Typography.h2>ポスト用アセットの処理</Typography.h2>

        <div className="space-y-6">
          <Card>
            {/* リンク入力 */}
            <CardHeader>
              <CardTitle>処理したいリンクを入力するinput/処理ボタン</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="text"
                placeholder={PLACEHOLDER_TEXTS.SUNO_LINK}
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="w-full p-3 border rounded-md"
              />
            </CardContent>

            {/* 画像アップロード */}
            <CardHeader>
              <CardTitle>画像アップロード</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
                <Typography.p className="text-muted-foreground">
                  {selectedFile
                    ? `選択中のファイル: ${selectedFile.name}`
                    : PLACEHOLDER_TEXTS.IMAGE_UPLOAD}
                </Typography.p>
                <Button
                  variant="outline"
                  className="mt-2"
                  onClick={handleImageSelectClick}
                >
                  画像を選択
                </Button>
              </div>
            </CardContent>

            {/* 処理 */}
            <CardContent>
              <Button onClick={handleProcessClick} className="w-full">
                処理開始
              </Button>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Typography.p className="text-sm text-muted-foreground">
                処理には数分かかる場合があります
              </Typography.p>
            </CardFooter>

            {/* 処理結果 */}
            <CardHeader>
              <Typography.h3>処理結果</Typography.h3>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 list-decimal list-inside">
                <li>リンクから、該当曲をmp3としてダウンロード</li>
                <li>mp4に変換</li>
                <li>アップロードした画像を元に、mp4に合成</li>
                <li>合成したmp4をダウンロード</li>
              </ol>
              {message && (
                <div
                  className={`
                    mt-4 p-3 border rounded-md transition-opacity duration-500 ease-in-out
                    ${isFading ? "opacity-0" : "opacity-100"}
                    ${
                      message.type === "success"
                        ? "bg-green-50 border-green-200"
                        : "bg-red-50 border-red-200"
                    }
                  `}
                >
                  <Typography.p
                    className={`text-sm ${
                      message.type === "success"
                        ? "text-green-800"
                        : "text-red-800"
                    }`}
                  >
                    {message.text}
                  </Typography.p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Layout.section>
    </>
  );
};

export default SongProcessing;
