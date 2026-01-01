import api from "./client";

export type PlagiarismCheckRequest = {
  text: string;
  threshold?: number;
};

export type PlagiarismCheckResponse = {
  originality_score: number;
  plagiarism_percent: number;
  sentences: Array<{ sentence: string; score: number; label: string }>;
  matches: Array<{ source: string; similarity: number; matched_text: string }>;
  status: string;
  heatmap_ready: boolean;
};

export type PlagiarismDirectCompareRequest = {
  text1: string;
  text2: string;
};

export const plagiarismApi = {
  uploadPdf: async (file: File): Promise<Record<string, unknown>> => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/plagiarism/upload-pdf", formData);
    return data;
  },
  check: async (payload: PlagiarismCheckRequest): Promise<PlagiarismCheckResponse> => {
    const { data } = await api.post<PlagiarismCheckResponse>("/plagiarism/check", payload);
    return data;
  },
  paragraph: async (payload: { text: string; threshold?: number }): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/paragraph-check", payload);
    return data;
  },
  comprehensive: async (payload: { text: string; threshold?: number }): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/comprehensive", payload);
    return data;
  },
  directCompare: async (payload: PlagiarismDirectCompareRequest): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/direct-compare", payload);
    return data;
  },
  paraphraseDetect: async (payload: { text: string }): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/paraphrase-detect", payload);
    return data;
  },
  exportReport: async (payload: Record<string, unknown>): Promise<Blob> => {
    const response = await api.post("/plagiarism/export-report", payload, { responseType: "blob" });
    return response.data;
  },
};
