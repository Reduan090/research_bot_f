import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

import Dashboard from "./pages/Dashboard";
import LegacyToolRedirect from "./pages/LegacyToolRedirect";
import PlagiarismTool from "./pages/PlagiarismTool";
import UploadDocuments from "./pages/UploadDocuments";
import TopicFinder from "./pages/TopicFinder";
import LiteratureReview from "./pages/LiteratureReview";
import GrammarStyle from "./pages/GrammarStyle";
import CitationManager from "./pages/CitationManager";
import AIWriter from "./pages/AIWriter";
import DocumentChat from "./pages/DocumentChat";
import Paraphraser from "./pages/Paraphraser";

import History from "./pages/History";
import Settings from "./pages/Settings";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/features" element={<Landing section="features" />} />
      <Route path="/about" element={<Landing section="about" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tools/:toolId" element={<LegacyToolRedirect />} />
          <Route path="/plagiarism" element={<PlagiarismTool />} />
          <Route path="/upload-documents" element={<UploadDocuments />} />
          <Route path="/document-chat" element={<DocumentChat />} />
          <Route path="/topic-finder" element={<TopicFinder />} />
          <Route path="/literature-review" element={<LiteratureReview />} />
          <Route path="/grammar-style" element={<GrammarStyle />} />
          <Route path="/paraphraser" element={<Paraphraser />} />
          <Route path="/citation-manager" element={<CitationManager />} />
          <Route path="/ai-writer" element={<AIWriter />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
