import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { researchService } from "../services/researchService";

export default function LiteratureReviewTool() {
  const navigate = useNavigate();

  const [focusArea, setFocusArea] = useState("");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<string>("");
  const [papers, setPapers] = useState<string[]>([]);
  const [paperCount, setPaperCount] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const data = await researchService.generateLiteratureReview({
        focusArea: focusArea.trim() ? focusArea.trim() : undefined,
        length,
      });
      setReview(data.review);
      setPapers(Array.isArray(data.papers) ? data.papers : []);
      setPaperCount(typeof data.paper_count === "number" ? data.paper_count : null);
    } catch {
      setError("Failed to generate literature review. Upload PDFs first, then try again.");
      setReview("");
      setPapers([]);
      setPaperCount(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Literature Review</h1>
          <p className="text-sm text-[#6B7280]">Generates a review grounded in uploaded PDFs.</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Inputs</h2>
          <p className="text-sm text-[#6B7280]">
            Backend: <span className="font-semibold">GET /literature-review/</span> (grounded in your uploaded PDFs)
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Focus area (optional)</label>
            <input
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              placeholder="e.g., IoT security gaps, federated learning privacy"
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Length</label>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value as typeof length)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              <option value="short">short</option>
              <option value="medium">medium</option>
              <option value="long">long</option>
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center justify-end">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Generating…" : "Generate review"}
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

      {review && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div className="p-6 border-b border-[#E5E7EB]">
            <h2 className="text-lg font-bold text-[#1F2937]">Review</h2>
            <div className="text-sm text-[#6B7280]">
              {paperCount !== null ? <span>{paperCount} papers analyzed</span> : null}
              {paperCount !== null && papers.length > 0 ? <span> • </span> : null}
              {papers.length > 0 ? <span>Sources: {papers.join(", ")}</span> : null}
            </div>
          </div>
          <div className="p-6">
            <div className="text-sm text-[#1F2937] whitespace-pre-wrap leading-relaxed">{review}</div>
          </div>
        </div>
      )}
    </div>
  );
}
