import api from "./client";
import type { TopicFinderResponse } from "../types";

export type TopicFinderParams = {
  domain: string;
  timePeriod: string;
  numTopics: number;
  useUploadedDocs: boolean;
};

export async function getTopicFinder(params: TopicFinderParams): Promise<TopicFinderResponse> {
  const { data } = await api.get<TopicFinderResponse>("/topic-finder/", {
    params: {
      domain: params.domain,
      time_period: params.timePeriod,
      num_topics: params.numTopics,
      use_uploaded_docs: params.useUploadedDocs,
    },
  });
  return data;
}
