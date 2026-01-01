import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { TopicFinderResponse } from "../types";
import { researchService } from "../services/researchService";

export default function TopicFinderTool() {
  const navigate = useNavigate();

  const [domain, setDomain] = useState("");
  const [timePeriod, setTimePeriod] = useState("Last 1 Year");
  const [numTopics, setNumTopics] = useState(5);
  const [useUploadedDocs, setUseUploadedDocs] = useState(true);
  const [result, setResult] = useState<TopicFinderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    const trimmed = domain.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);
    try {
      const data: TopicFinderResponse = await researchService.topicFinder({
        domain: trimmed,
        timePeriod,
        numTopics,
        useUploadedDocs,
      });
      setResult(data);
    } catch {
      setError("Failed to generate topics. Please try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Topic Finder</h1>
          <p className="text-sm text-[#6B7280]">Generate researchable topics, questions, and gaps from a domain.</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Inputs</h2>
          <p className="text-sm text-[#6B7280]">
            Backend: <span className="font-semibold">GET /topic-finder/</span> (domain + time period + topic count)
          </p>
        </div>
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Domain</label>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g., IoT security, healthcare NLP, reinforcement learning"
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Time period</label>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              <option>Last 1 Year</option>
              <option>Last 5 Years</option>
              <option>Last 10 Years</option>
            </select>
            <div className="text-xs text-[#9CA3AF]">Mapped to backend-supported time windows.</div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Number of topics</label>
            <select
              value={numTopics}
              onChange={(e) => setNumTopics(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              {Array.from({ length: 8 }, (_, i) => i + 3).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <div className="text-xs text-[#9CA3AF]">Backend expects 3–10 topics.</div>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="useUploadedDocs"
              type="checkbox"
              checked={useUploadedDocs}
              onChange={(e) => setUseUploadedDocs(e.target.checked)}
              className="w-5 h-5 rounded border-[#E5E7EB] text-primary-green focus:ring-primary-green"
            />
            <label htmlFor="useUploadedDocs" className="text-sm font-semibold text-[#374151]">
              Use uploaded PDFs
            </label>
          </div>

          <div className="lg:col-span-3 flex items-center justify-between gap-4">
            <div className="text-xs text-[#9CA3AF]">Endpoint: `GET /topic-finder/`</div>
            <button
              onClick={handleGenerate}
              disabled={loading || !domain.trim()}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Generating…" : "Generate topics"}
            </button>
          </div>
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

      {result && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Summary</div>
              <div className="text-lg font-bold text-[#1F2937]">{result.paper_count} papers analyzed</div>
              {result.message && <div className="text-sm text-[#6B7280]">{result.message}</div>}
            </div>
            <div className="text-sm text-[#6B7280]">Generated topics: {result.topics.length}</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {result.topics.map((t, idx) => (
              <div key={`${t.topic}-${idx}`} className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Topic</div>
                    <div className="text-lg font-bold text-[#1F2937] mt-1">{t.topic}</div>
                  </div>
                  <div className="text-xs font-bold text-primary-green bg-primary-green/5 border border-primary-green/10 px-3 py-1 rounded-full">
                    Confidence {t.confidence_score}/100
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest">Research question</div>
                    <div className="text-sm text-[#1F2937] mt-1">{t.research_question}</div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest">Importance</div>
                      <div className="text-sm text-[#4B5563] mt-1">{t.importance}</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest">Current direction</div>
                      <div className="text-sm text-[#4B5563] mt-1">{t.current_direction}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest">Research gap</div>
                    <div className="text-sm text-[#4B5563] mt-1">{t.research_gap}</div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F3F4F6]">
                    <div className="text-xs text-[#6B7280]">Status: {t.status}</div>
                    <div className="text-xs text-[#6B7280]">Sources: {t.sources.length}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm">
            <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Raw configs</div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 overflow-auto">
                <div className="text-xs font-semibold text-[#374151] mb-2">Trend chart</div>
                <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{JSON.stringify(result.trend_chart_config, null, 2)}</pre>
              </div>
              <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 overflow-auto">
                <div className="text-xs font-semibold text-[#374151] mb-2">Word cloud</div>
                <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{JSON.stringify(result.word_cloud_data, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
