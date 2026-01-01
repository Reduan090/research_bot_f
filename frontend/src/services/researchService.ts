import api from "../lib/api";
import type { QueryResponse, TopicFinderResponse } from "../types";

export type UploadResponse = {
  document_count?: number;
  chunks_added?: number;
  filenames?: string[];
  message?: string;
  [key: string]: unknown;
};

export type QueryRequest = {
  question: string;
  session_id?: string | null;
  chunks?: number;
  temperature?: number;
  style?: "Concise" | "Detailed" | "Bullet";
  document_names?: string[];
};

export type TopicFinderParams = {
  domain: string;
  timePeriod: string;
  numTopics: number;
  useUploadedDocs: boolean;
};

export type LiteratureReviewParams = {
  focusArea?: string;
  length?: "short" | "medium" | "long";
};

export type LiteratureReviewResponse = {
  review: string;
  paper_count: number;
  papers: string[];
  focus_area: string;
  length: string;
};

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

export type CitationFetchResponse = {
  title?: string;
  authors?: string[];
  year?: number | null;
  journal?: string;
  volume?: string | null;
  issue?: string | null;
  pages?: string | null;
  doi?: string | null;
  publisher?: string;
  error?: string;
  [key: string]: unknown;
};

export type CitationGenerateRequest = {
  text: string;
  save_to_db?: boolean;
};

export type CitationGenerateResponse = {
  APA: string;
  MLA: string;
  IEEE: string;
  Chicago: string;
  Harvard: string;
  Vancouver: string;
  Springer: string;
  BibTeX: string;
};

export type CitationLibraryResponse = {
  saved_items: Array<Record<string, unknown>>;
};

export const researchService = {
  uploadDocuments: async (files: FileList | File[]): Promise<UploadResponse> => {
    const fileArray = Array.isArray(files) ? files : Array.from(files);
    const formData = new FormData();
    for (const file of fileArray) {
      formData.append("files", file);
    }

    const { data } = await api.post<UploadResponse>("/upload/", formData);
    return data;
  },

  queryDocuments: async (request: QueryRequest): Promise<QueryResponse> => {
    const { data } = await api.post<QueryResponse>("/query/", request);
    return data;
  },

  topicFinder: async (params: TopicFinderParams): Promise<TopicFinderResponse> => {
    const { data } = await api.get<TopicFinderResponse>("/topic-finder/", {
      params: {
        domain: params.domain,
        time_period: params.timePeriod,
        num_topics: params.numTopics,
        use_uploaded_docs: params.useUploadedDocs,
      },
    });
    return data;
  },

  // ---------------- Literature Review ----------------
  generateLiteratureReview: async (params: LiteratureReviewParams): Promise<LiteratureReviewResponse> => {
    const { data } = await api.get<LiteratureReviewResponse>("/literature-review/", {
      params: {
        focus_area: params.focusArea,
        length: params.length ?? "medium",
      },
    });
    return data;
  },

  // ---------------- AI Writer ----------------
  aiWriterOutline: async (payload: AiWriterOutlineRequest): Promise<AiWriterOutlineResponse> => {
    const { data } = await api.post<AiWriterOutlineResponse>("/ai-writer/outline", payload);
    return data;
  },

  aiWriterSection: async (payload: AiWriterSectionRequest): Promise<AiWriterSectionResponse> => {
    const { data } = await api.post<AiWriterSectionResponse>("/ai-writer/section", payload);
    return data;
  },

  aiWriterFullPaper: async (payload: AiWriterFullPaperRequest): Promise<AiWriterFullPaperResponse> => {
    const { data } = await api.post<AiWriterFullPaperResponse>("/ai-writer/full-paper", payload);
    return data;
  },

  aiWriterRefine: async (text: string): Promise<{ refined?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/refine", { text });
    return data;
  },

  aiWriterExpand: async (text: string): Promise<{ expanded?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/expand", { text });
    return data;
  },

  aiWriterKeywords: async (text: string): Promise<{ keywords?: string[]; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/keywords", { text });
    return data;
  },

  aiWriterAbstract: async (text: string): Promise<{ abstract?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/abstract", { text });
    return data;
  },

  aiWriterConclusion: async (text: string): Promise<{ conclusion?: string; [key: string]: unknown }> => {
    const { data } = await api.post("/ai-writer/conclusion", { text });
    return data;
  },

  aiWriterExportPdf: async (payload: { title: string; content: string }): Promise<Blob> => {
    const response = await api.post("/ai-writer/export/pdf", payload, { responseType: "blob" });
    return response.data;
  },

  aiWriterExportDocx: async (payload: { title: string; content: string }): Promise<Blob> => {
    const response = await api.post("/ai-writer/export/docx", payload, { responseType: "blob" });
    return response.data;
  },

  // ---------------- Plagiarism ----------------
  plagiarismUploadPdf: async (file: File): Promise<Record<string, unknown>> => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/plagiarism/upload-pdf", formData);
    return data;
  },

  plagiarismCheck: async (payload: PlagiarismCheckRequest): Promise<PlagiarismCheckResponse> => {
    const { data } = await api.post<PlagiarismCheckResponse>("/plagiarism/check", payload);
    return data;
  },

  // The following endpoints are referenced by the current UI. If your backend doesn't
  // expose them yet, keep them unused until backend is ready.
  plagiarismParagraph: async (payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/paragraph-check", payload);
    return data;
  },

  paraphraseCheck: async (payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/paraphrase-detect", payload);
    return data;
  },

  comprehensive: async (payload: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/comprehensive", payload);
    return data;
  },

  directCompare: async (payload: PlagiarismDirectCompareRequest): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/plagiarism/direct-compare", payload);
    return data;
  },

  exportReport: (payload: Record<string, unknown>) => api.post("/plagiarism/export-report", payload, { responseType: "blob" }),

  // ---------------- Grammar & Style ----------------
  grammarCheck: async (payload: GrammarStyleTextRequest): Promise<GrammarCheckResponse> => {
    const { data } = await api.post<GrammarCheckResponse>("/grammar-style/check", payload);
    return data;
  },

  paraphrase: async (payload: GrammarStyleTextRequest): Promise<{ style?: string; paraphrased?: string }> => {
    const { data } = await api.post("/grammar-style/paraphrase", payload);
    return data;
  },

  grammarRefine: async (payload: GrammarStyleTextRequest): Promise<{ refined?: string }> => {
    const { data } = await api.post("/grammar-style/refine", payload);
    return data;
  },

  translateAcademicStyles: async (payload: GrammarStyleTextRequest): Promise<Record<string, unknown>> => {
    const { data } = await api.post("/grammar-style/translate", payload);
    return data;
  },

  grammarChat: async (payload: GrammarChatRequest): Promise<GrammarChatResponse> => {
    const { data } = await api.post<GrammarChatResponse>("/grammar-style/chat", payload);
    return data;
  },

  // ---------------- Citation ----------------
  citationFetch: async (query: string): Promise<CitationFetchResponse> => {
    const { data } = await api.get<CitationFetchResponse>("/citation/fetch", { params: { query } });
    return data;
  },

  citationGenerate: async (payload: CitationGenerateRequest): Promise<CitationGenerateResponse> => {
    const { data } = await api.post<CitationGenerateResponse>("/citation/generate", payload);
    return data;
  },

  citationLibrary: async (): Promise<CitationLibraryResponse> => {
    const { data } = await api.get<CitationLibraryResponse>("/citation/library");
    return data;
  },
};
