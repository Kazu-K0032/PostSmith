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
