import api from "./client";
import type { QueryResponse } from "../types";

export type QueryRequest = {
  question: string;
  session_id?: string | null;
  chunks?: number;
  temperature?: number;
  style?: "Concise" | "Detailed" | "Bullet";
  document_names?: string[];
};

export async function queryDocuments(request: QueryRequest): Promise<QueryResponse> {
  const { data } = await api.post<QueryResponse>("/query/", request);
  return data;
}
