import React from "react";
import { Navigate, useParams } from "react-router-dom";

const LegacyToolRedirect: React.FC = () => {
  const { toolId } = useParams();

  if (!toolId) return <Navigate to="/dashboard" replace />;

  const map: Record<string, string> = {
    "document-chat": "/document-chat",
    "literature-review": "/literature-review",
    citation: "/citation-manager",
    writer: "/ai-writer",
    "topic-finder": "/topic-finder",
    grammar: "/grammar-style",
    paraphraser: "/paraphraser",
    plagiarism: "/plagiarism",
  };

  return <Navigate to={map[toolId] ?? "/dashboard"} replace />;
};

export default LegacyToolRedirect;
