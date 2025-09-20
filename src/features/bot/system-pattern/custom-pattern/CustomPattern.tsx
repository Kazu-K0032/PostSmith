import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { maxContentWidth } from "../../_shared/constants/style.constants";

interface CustomPatternProps {
  handleSave: () => void;
}

export default function CustomPattern({ handleSave }: CustomPatternProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>カスタムパターン</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>カスタムルール</Label>
          <textarea
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            style={maxContentWidth}
            rows={3}
            placeholder="カスタムルールを入力してください"
          />
        </div>
        <Button onClick={handleSave} className="w-full" style={maxContentWidth}>
          保存
        </Button>
      </CardContent>
    </Card>
  );
}
