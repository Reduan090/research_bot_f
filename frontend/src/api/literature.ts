import api from "./client";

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

export async function generateLiteratureReview(params: LiteratureReviewParams): Promise<LiteratureReviewResponse> {
  const { data } = await api.get<LiteratureReviewResponse>("/literature-review/", {
    params: {
      focus_area: params.focusArea,
      length: params.length ?? "medium",
    },
  });
  return data;
}
