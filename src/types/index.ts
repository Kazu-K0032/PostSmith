// 歌詞関連の型
export interface Lyrics {
  id: string;
  content: string;
  title?: string;
  artist?: string;
  createdAt: Date;
  updatedAt: Date;
}

// SunoAI API関連の型
export interface SunoAIRequest {
  lyrics: string;
  style?: string;
  duration?: number;
}

export interface SunoAIResponse {
  id: string;
  url: string;
  status: "processing" | "completed" | "failed";
  downloadUrl?: string;
}

// ファイルアップロード関連の型
export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

// 処理ステップの型
export interface ProcessingStep {
  id: string;
  name: string;
  status: "pending" | "processing" | "completed" | "failed";
  description: string;
}

// アプリケーションの状態型
export interface AppState {
  currentLyrics: Lyrics | null;
  sunoAIResponse: SunoAIResponse | null;
  uploadedImage: UploadedFile | null;
  processingSteps: ProcessingStep[];
  isProcessing: boolean;
}
