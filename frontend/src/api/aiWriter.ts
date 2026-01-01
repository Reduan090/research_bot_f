import api from "./client";

export type AiWriterOutlineRequest = {
  topic: string;
  depth?: "short" | "medium" | "long" | string;
};

export type AiWriterOutlineResponse = {
  outline?: string[];
  raw_output?: unknown;
  [key: string]: unknown;
};

export type AiWriterSectionRequest = {
  topic: string;
  section_title: string;
  words?: number;
  use_docs?: boolean;
};

export type AiWriterSectionResponse = {
  title?: string;
  content?: string;
  citations?: string[];
  raw_output?: unknown;
  [key: string]: unknown;
};

export type AiWriterFullPaperRequest = {
  topic: string;
  words_per_section?: number;
  use_docs?: boolean;
};

export type AiWriterFullPaperResponse = {
  title: string;
  sections: string[];
  abstract: string;
  keywords: string[];
  paper: string;
  citations: string[];
};

export const aiWriterApi = {
  outline: async (payload: AiWriterOutlineRequest): Promise<AiWriterOutlineResponse> => {
    const { data } = await api.post<AiWriterOutlineResponse>("/ai-writer/outline", payload);
    return data;
  },
  section: async (payload: AiWriterSectionRequest): Promise<AiWriterSectionResponse> => {
    const { data } = await api.post<AiWriterSectionResponse>("/ai-writer/section", payload);
    return data;
  },
  fullPaper: async (payload: AiWriterFullPaperRequest): Promise<AiWriterFullPaperResponse> => {
    const { data } = await api.post<AiWriterFullPaperResponse>("/ai-writer/full-paper", payload);
    return data;
  },
  refine: async (text: string): Promise<{ refined?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/refine", { text });
    return data;
  },
  expand: async (text: string): Promise<{ expanded?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/expand", { text });
    return data;
  },
  keywords: async (text: string): Promise<{ keywords?: string[]; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/keywords", { text });
    return data;
  },
  abstract: async (text: string): Promise<{ abstract?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/abstract", { text });
    return data;
  },
  conclusion: async (text: string): Promise<{ conclusion?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/conclusion", { text });
    return data;
  },
  exportPdf: async (payload: { title: string; content: string }): Promise<Blob> => {
    const response = await api.post("/ai-writer/export/pdf", payload, { responseType: "blob" });
    return response.data;
  },
  exportDocx: async (payload: { title: string; content: string }): Promise<Blob> => {
    const response = await api.post("/ai-writer/export/docx", payload, { responseType: "blob" });
    return response.data;
  },
};
