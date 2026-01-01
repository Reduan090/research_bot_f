import { useMemo, useState } from "react";

import DocumentUpload from "../components/DocumentUpload";
import type { ChatMessage, QueryResponse } from "../types";
import { researchService } from "../services/researchService";

export default function DocumentChat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Document-chat advanced options (mirrors backend/models/query_schemas.py)
  const [queryStyle, setQueryStyle] = useState<"Detailed" | "Concise" | "Bullet">("Detailed");
  const [queryTemperature, setQueryTemperature] = useState(0.7);
  const [queryChunks, setQueryChunks] = useState(5);
  const [documentNamesInput, setDocumentNamesInput] = useState("");

  const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
  const clampChunks = (value: number) => Math.min(10, Math.max(1, value));

  const documentNames = useMemo(() => {
    return documentNamesInput
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);
  }, [documentNamesInput]);

  const handleAsk = async () => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);

    const optimisticHistory: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(optimisticHistory);
    setQuestion("");

    // Enforce backend constraints client-side.
    const temperature = clamp01(Number.isFinite(queryTemperature) ? queryTemperature : 0.7);
    const chunks = clampChunks(Number.isFinite(queryChunks) ? queryChunks : 5);
    const style: "Concise" | "Detailed" | "Bullet" =
      queryStyle === "Concise" || queryStyle === "Bullet" ? queryStyle : "Detailed";

    // Reflect the clamped/enforced values back into the UI.
    setQueryTemperature(temperature);
    setQueryChunks(chunks);
    setQueryStyle(style);

    try {
      const data: QueryResponse = await researchService.queryDocuments({
        question: trimmed,
        session_id: sessionId,
        chunks,
        temperature,
        style,
        document_names: documentNames.length > 0 ? documentNames : undefined,
      });

      setSessionId(data.session_id ?? null);
      setSources(Array.isArray(data.sources) ? data.sources : []);

      if (Array.isArray(data.history) && data.history.length > 0) {
        setMessages(data.history);
      } else {
        setMessages([...optimisticHistory, { role: "assistant", content: data.answer }]);
      }
    } catch {
      setError("Failed to query your documents. Please try again.");
      setMessages(optimisticHistory);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Document Chat</h1>
          <p className="text-sm text-[#6B7280]">Upload PDFs to build your research context.</p>
        </div>
        <div className="flex items-center gap-4">
          {sessionId && (
            <div className="text-xs font-semibold text-[#6B7280]">
              Session: <span className="font-mono">{sessionId}</span>
            </div>
          )}
          <button
            onClick={() => {
              setMessages([]);
              setSources([]);
              setSessionId(null);
              setError(null);
              setQuestion("");

              setQueryStyle("Detailed");
              setQueryTemperature(0.7);
              setQueryChunks(5);
              setDocumentNamesInput("");
            }}
            className="text-sm font-bold text-primary-green hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      <DocumentUpload />

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB] flex items-start justify-between gap-6">
          <div>
            <h2 className="text-lg font-bold text-[#1F2937]">Ask a question</h2>
            <p className="text-sm text-[#6B7280]">Answers are grounded in your uploaded PDFs (RAG).</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl">
            <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Backend constraints</div>
            <div className="text-sm text-[#4B5563] mt-1">
              Temperature is clamped to 0–1, chunks to 1–10, and style must be one of Concise / Detailed / Bullet.
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm font-medium text-red-700">{error}</p>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#374151]">Question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={3}
              disabled={loading}
              placeholder="Example: Summarize the main findings and list key limitations."
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
            />
            <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>Be specific: mention paper names or sections if needed.</span>
              <span>{question.trim().length} chars</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Style</label>
                <select
                  value={queryStyle}
                  onChange={(e) => setQueryStyle(e.target.value as typeof queryStyle)}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                >
                  <option value="Concise">Concise</option>
                  <option value="Detailed">Detailed</option>
                  <option value="Bullet">Bullet</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Temperature</label>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={queryTemperature}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setQueryTemperature(Number.isFinite(next) ? clamp01(next) : 0.7);
                  }}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Chunks</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  value={queryChunks}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setQueryChunks(Number.isFinite(next) ? clampChunks(next) : 5);
                  }}
                  disabled={loading}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Document names (optional)</label>
                <input
                  type="text"
                  value={documentNamesInput}
                  onChange={(e) => setDocumentNamesInput(e.target.value)}
                  disabled={loading}
                  placeholder="paper1.pdf, paper2.pdf"
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-[#9CA3AF]">Tip: set chunks low for faster answers.</div>
              <button
                onClick={handleAsk}
                disabled={loading || question.trim().length === 0}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Thinking…" : "Ask"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E7EB]">
            <div className="px-5 py-4 border-b border-[#E5E7EB]">
              <div className="text-sm font-bold text-[#1F2937]">Conversation</div>
              <div className="text-xs text-[#6B7280]">{messages.length} message(s)</div>
            </div>
            <div className="p-5 space-y-3">
              {messages.length === 0 ? (
                <div className="text-sm text-[#6B7280]">No messages yet.</div>
              ) : (
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border ${
                      m.role === "user"
                        ? "bg-[#F9FAFB] border-[#E5E7EB]"
                        : "bg-white border-[#E5E7EB]"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">
                      {m.role === "user" ? "You" : "Assistant"}
                    </div>
                    <div className="text-sm text-[#1F2937] whitespace-pre-wrap mt-1">{m.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {sources.length > 0 && (
            <div className="bg-white rounded-xl border border-[#E5E7EB]">
              <div className="px-5 py-4 border-b border-[#E5E7EB]">
                <div className="text-sm font-bold text-[#1F2937]">Sources</div>
              </div>
              <div className="p-5">
                <ul className="space-y-1">
                  {sources.map((s) => (
                    <li key={s} className="text-sm text-[#374151] truncate">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
