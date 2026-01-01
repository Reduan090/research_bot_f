import api from "./client";

export type GrammarStyleTextRequest = {
  text: string;
  style?: "academic" | "simple" | "technical" | "concise" | string;
  session_id?: string;
};

export type GrammarCheckResponse = {
  corrected_text: string;
  readability_score: number | string;
  note: string;
};

export type GrammarChatRequest = {
  session_id: string;
  message: string;
};

export type GrammarChatResponse = {
  reply: string;
  session_id: string;
};

export const grammarApi = {
  check: async (payload: GrammarStyleTextRequest): Promise<GrammarCheckResponse> => {
    const { data } = await api.post<GrammarCheckResponse>("/grammar-style/check", payload);
    return data;
  },
  paraphrase: async (payload: GrammarStyleTextRequest): Promise<{ style?: string; paraphrased?: string }> => {
    const { data } = await api.post("/grammar-style/paraphrase", payload);
    return data;
  },
  refine: async (payload: GrammarStyleTextRequest): Promise<{ refined?: string }> => {
    const { data } = await api.post("/grammar-style/refine", payload);
    return data;
  },
  translateAcademicStyles: async (payload: GrammarStyleTextRequest): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/grammar-style/translate", payload);
    return data;
  },
  chat: async (payload: GrammarChatRequest): Promise<GrammarChatResponse> => {
    const { data } = await api.post<GrammarChatResponse>("/grammar-style/chat", payload);
    return data;
  },
};
