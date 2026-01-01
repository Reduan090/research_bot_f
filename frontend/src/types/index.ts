// frontend/src/types/index.ts
export interface Document {
  filename: string;
  size: number;
  uploadedAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface QueryResponse {
  answer: string;
  sources: string[];
  session_id: string;
  history: ChatMessage[];
}

export interface TopicSuggestion {
  topic: string;
  research_question: string;
  importance: string;
  current_direction: string;
  research_gap: string;
  confidence_score: number;
  status: string;
  sources: string[];
}

export interface TopicFinderResponse {
  topics: TopicSuggestion[];
  trend_chart_config: Record<string, unknown>;
  word_cloud_data: Record<string, unknown>;
  paper_count: number;
  message?: string;
}