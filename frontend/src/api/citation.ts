import api from "./client";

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

export const citationApi = {
  fetch: async (query: string): Promise<CitationFetchResponse> => {
    const { data } = await api.get<CitationFetchResponse>("/citation/fetch", { params: { query } });
    return data;
  },
  generate: async (payload: CitationGenerateRequest): Promise<CitationGenerateResponse> => {
    const { data } = await api.post<CitationGenerateResponse>("/citation/generate", payload);
    return data;
  },
  library: async (): Promise<CitationLibraryResponse> => {
    const { data } = await api.get<CitationLibraryResponse>("/citation/library");
    return data;
  },
};
