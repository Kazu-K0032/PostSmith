"use client";

import { useState } from "react";
import { Layout } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { config } from "@/constants/config";
import LyricsTextArea from "./lyricsTextArea/lyricsTextArea";
import { getSampleLyrics, countCharacters, countLines } from "@/lib/lyrics";
import { mockPostOpenAi } from "@/lib/openAi/clients/sunoAi";
import { mockPostSunoAi } from "@/lib/sunoAi";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SAMPLE_SCENE } from "@/mocks/mockLyrics";
const LyricsEditor = () => {
  const [countLyrics, setCountLyrics] = useState("");
  const [responseLyrics, setResponseLyrics] = useState("");
  const [sunoAiResponse, setSunoAiResponse] = useState<string[]>([]);

  // 『歌詞を送信』ボタン押下時の処理
  const handlePostLyrics = () => {
    // 本番用
    // postOpenAi(countLyrics, "lyrics");

    // モック用
    mockPostOpenAi("lyrics").then((res) => {
      setResponseLyrics(res.lyrics);
    });
  };

  // 『モック歌詞の挿入』ボタン押下時の処理
  const mockHandleInsertSample = () => {
    setCountLyrics(getSampleLyrics());
  };

  // 『情景を送信』ボタン押下時の処理
  const handlePostScene = () => {
    // 本番用
    // postOpenAi(countLyrics, "scene");

    // モック用
    mockPostOpenAi("scene").then((res) => {
      setResponseLyrics(res.lyrics);
    });
  };

  // SunoAI APIに歌詞を送信
  const handlePostSunoAi = () => {
    // 本番用
    // postSunoAi(responseLyrics);

    // モック用
    mockPostSunoAi().then((res) => {
      setSunoAiResponse(res.urlList);
    });
  };

  // 『モック情景の挿入』ボタン押下時の処理
  const mockHandleInsertScene = () => {
    setCountLyrics(SAMPLE_SCENE);
  };

  return (
    <>
      <Layout.section>
        <Typography.h2>歌詞テキストエリア</Typography.h2>

        <div className="space-y-4">
          <Card className="flex flex-col gap-8">
            {/* 歌詞入力エリア */}
            <div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  歌詞入力エリア
                  <Badge variant="secondary">入力</Badge>
                </CardTitle>
                <CardDescription>
                  歌詞を入力して、AIによる音楽生成を行います
                </CardDescription>
              </CardHeader>
              <Tabs defaultValue="lyrics">
                <TabsList className="flex justify-center bg-green-300 min-w-md mx-auto">
                  <TabsTrigger value="lyrics">歌詞を入力</TabsTrigger>
                  <TabsTrigger value="scene">情景を入力</TabsTrigger>
                </TabsList>
                <TabsContent value="lyrics">
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-md">
                      <LyricsTextArea
                        lyrics={countLyrics}
                        setLyrics={setCountLyrics}
                        isLyrics
                      />
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button onClick={handlePostLyrics}>歌詞を送信</Button>
                      <Button onClick={mockHandleInsertSample}>
                        モック歌詞の挿入
                      </Button>
                    </div>
                    {countLyrics && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        文字数: {countCharacters(countLyrics)} | 行数:{" "}
                        {countLines(countLyrics)}
                      </div>
                    )}
                  </CardContent>
                </TabsContent>
                <TabsContent value="scene">
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-md">
                      <LyricsTextArea
                        lyrics={countLyrics}
                        setLyrics={setCountLyrics}
                      />
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button onClick={handlePostScene}>情景を送信</Button>
                      <Button onClick={mockHandleInsertScene}>
                        モック情景の挿入
                      </Button>
                    </div>
                    {countLyrics && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        文字数: {countCharacters(countLyrics)} | 行数:{" "}
                        {countLines(countLyrics)}
                      </div>
                    )}
                  </CardContent>
                </TabsContent>
              </Tabs>
            </div>

            {/* 歌詞出力エリア */}
            <div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  結果の出力エリア
                  <Badge variant="outline">出力</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gray-100 rounded-md">
                  <LyricsTextArea
                    lyrics={responseLyrics}
                    setLyrics={setResponseLyrics}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handlePostLyrics}>歌詞の再送信</Button>
                </div>
              </CardContent>
            </div>

            {/* SunoAI APIに送信ボタン */}
            <div className="flex flex-col gap-2">
              <CardHeader className="flex items-center gap-2">
                <CardTitle>歌詞を元にSunoAI APIに送信</CardTitle>
                <Link
                  href={config.sunoAI.links.SONG}
                  target="_blank"
                  className="link-style"
                >
                  SunoAI
                </Link>
              </CardHeader>
              <CardContent>
                <Button onClick={handlePostSunoAi}>SunoAI APIに送信</Button>
              </CardContent>
            </div>

            {/* リンクを表示 */}
            <div>
              <CardHeader>
                <CardTitle>結果のリンクを表示</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-3 bg-muted rounded-md flex flex-col items-start gap-2">
                  {sunoAiResponse.map((url, index) => (
                    <Link
                      key={index}
                      href={url}
                      target="_blank"
                      className="link-style text-sm inline-block"
                    >
                      {url}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </div>
          </Card>
        </div>
      </Layout.section>
    </>
  );
};

export default LyricsEditor;
