import type { ReactElement } from "react";

export const ToolType = {
  WRITER: "writer",
  PARAPHRASER: "paraphraser",
  GRAMMAR: "grammar",
  PLAGIARISM: "plagiarism",
  CITATION: "citation",
  DOC_CHAT: "document-chat",
  LIT_REVIEW: "literature-review",
  TOPIC_FINDER: "topic-finder",
} as const;

export type ToolType = (typeof ToolType)[keyof typeof ToolType];

export interface ToolMetadata {
  id: ToolType;
  name: string;
  description: string;
  icon: ReactElement;
  path: string;
}

export interface User {
  id?: string;
  email: string;
  name?: string;
}
