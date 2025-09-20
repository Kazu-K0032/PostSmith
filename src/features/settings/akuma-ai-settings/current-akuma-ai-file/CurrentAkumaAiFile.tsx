import { CheckCircle, Calendar } from "lucide-react";
import { formatDate } from "../AkumaAiSettings.utils";
import { generateTabColorStyles } from "../../_shared/utils/color.utils";

interface CurrentAkumaAiFileProps {
  fileName: string;
  fileSize?: number;
  uploadDate?: string;
  tabColor?: string;
}

export default function CurrentAkumaAiFile({
  fileName,
  fileSize,
  uploadDate,
  tabColor,
}: CurrentAkumaAiFileProps) {
  const { containerStyle } = generateTabColorStyles(tabColor);

  return (
    <div className="mb-4 p-3 border rounded-lg" style={containerStyle}>
      <div className="flex items-center gap-2">
        <CheckCircle className="w-4 h-4 text-green-600" />
        <span className="text-sm text-gray-800">
          現在のファイル: {fileName}
        </span>
      </div>
      {fileSize && (
        <div className="text-xs text-gray-600 mt-1">
          サイズ: {(fileSize / 1024).toFixed(1)} KB
        </div>
      )}
      <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
        <Calendar className="w-3 h-3" />
        <span>
          アップロード日時: {formatDate(uploadDate || new Date().toISOString())}
        </span>
      </div>
    </div>
  );
}
