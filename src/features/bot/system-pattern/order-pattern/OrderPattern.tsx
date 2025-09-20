"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { maxContentWidth } from "../../_shared/constants/style.constants";

interface OrderPatternProps {
  patternConfig: {
    words?: string[];
  };
  onWordChange: (index: number, value: string) => void;
  onAddWordInput: () => void;
  onGeneratePreview: () => void;
  onSave: () => void;
  previewResult?: string;
  shuffledWords?: string[];
}

export default function OrderPattern({
  patternConfig,
  onWordChange,
  onAddWordInput,
  onGeneratePreview,
  onSave,
  previewResult,
  shuffledWords = [],
}: OrderPatternProps) {
  return (
    <div className="space-y-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>並び替えパターン</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 max-w-[800px] mx-auto w-full">
            <Label>ワード</Label>
            {(patternConfig.words ?? []).map((word, idx) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <Input
                  placeholder={`ワード${idx + 1}`}
                  value={word}
                  onChange={(e) => onWordChange(idx, e.target.value)}
                  style={maxContentWidth}
                />
                {idx === (patternConfig.words?.length ?? 0) - 1 && (
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={onAddWordInput}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button
            onClick={onGeneratePreview}
            className="w-full"
            style={maxContentWidth}
          >
            プレビュー生成
          </Button>
          <Button
            onClick={onSave}
            className="w-full mt-4"
            style={maxContentWidth}
          >
            保存
          </Button>
        </CardContent>
      </Card>

      {previewResult && (
        <Card className="w-full max-w-none">
          <CardHeader>
            <CardTitle>プレビュー結果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm mb-2">{previewResult}</p>
              {shuffledWords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {shuffledWords.map((word, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded shadow text-base"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
