import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { researchService, type CitationGenerateResponse } from "../services/researchService";

export default function CitationTool() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const [saveToDb, setSaveToDb] = useState(false);

  const [loading, setLoading] = useState<null | "fetch" | "generate" | "library">(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CitationGenerateResponse | null>(null);
  const [libraryJson, setLibraryJson] = useState<string>("");

  const normalizeFetchQuery = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return "";

    // Backend accepts DOI only when query starts with "10.".
    // If user pastes a DOI URL, extract the DOI part.
    const lower = trimmed.toLowerCase();
    const doiOrgIdx = lower.indexOf("doi.org/");
    if (doiOrgIdx !== -1) {
      const maybeDoi = trimmed.slice(doiOrgIdx + "doi.org/".length).trim();
      return maybeDoi;
    }

    // Backend accepts arXiv only if query contains the substring "arxiv".
    // If user pastes a bare arXiv id like 2301.00001, prefix it.
    if (!lower.includes("arxiv") && /^\d{4}\.\d{4,5}$/.test(trimmed)) {
      return `arxiv:${trimmed}`;
    }

    return trimmed;
  };

  const fetchMetadata = async () => {
    const normalized = normalizeFetchQuery(query);
    if (!normalized || loading) return;

    const lower = normalized.toLowerCase();
    const isBackendValid = normalized.startsWith("10.") || lower.includes("arxiv");
    if (!isBackendValid) {
      setError("Enter a DOI (must start with 10.) or an ArXiv query that contains 'arxiv'.");
      return;
    }

    setError(null);
    setLoading("fetch");
    try {
      const data = await researchService.citationFetch(normalized);
      setText(JSON.stringify(data, null, 2));
    } catch {
      setError("Metadata fetch failed. Provide a DOI (starts with 10.) or an ArXiv id/url.");
    } finally {
      setLoading(null);
    }
  };

  const generate = async () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading("generate");
    try {
      const data = await researchService.citationGenerate({ text: trimmed, save_to_db: saveToDb });
      setResult(data);
    } catch {
      setError("Citation generation failed. Please try again.");
      setResult(null);
    } finally {
      setLoading(null);
    }
  };

  const loadLibrary = async () => {
    if (loading) return;

    setError(null);
    setLoading("library");
    try {
      const data = await researchService.citationLibrary();
      setLibraryJson(JSON.stringify(data.saved_items ?? [], null, 2));
    } catch {
      setError("Failed to load citation library.");
      setLibraryJson("");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Citation Manager</h1>
          <p className="text-sm text-[#6B7280]">Endpoints: `/citation/fetch`, `/citation/generate`, `/citation/library`</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Fetch metadata (optional)</h2>
          <p className="text-sm text-[#6B7280]">Backend: <span className="font-semibold">GET /citation/fetch</span> (query is DOI or ArXiv)</p>
        </div>
        <div className="p-6 flex flex-col sm:flex-row gap-4 items-start sm:items-end">
          <div className="w-full">
            <label className="block text-sm font-semibold text-[#374151] mb-2">DOI or ArXiv</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 10.1038/s41586-020-2649-2 or arxiv:2301.00001"
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            />
            <div className="text-xs text-[#9CA3AF] mt-2">
              Tip: DOI must start with <span className="font-semibold">10.</span> (DOI URLs are auto-extracted). For arXiv, use
              <span className="font-semibold"> arxiv:</span> or an arxiv.org link.
            </div>
          </div>
          <button
            onClick={fetchMetadata}
            disabled={loading !== null || !query.trim()}
            className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading === "fetch" ? "Fetching…" : "Fetch"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Generate citations</h2>
          <p className="text-sm text-[#6B7280]">Backend: <span className="font-semibold">POST /citation/generate</span></p>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-semibold text-[#374151]">Reference details / JSON</label>
            <label className="flex items-center gap-2 text-sm text-[#374151]">
              <input type="checkbox" checked={saveToDb} onChange={(e) => setSaveToDb(e.target.checked)} />
              Save to library
            </label>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder="Paste a reference or metadata"
            className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
          />
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={loadLibrary}
              disabled={loading !== null}
              className="text-sm font-bold text-primary-green hover:underline"
            >
              {loading === "library" ? "Loading…" : "Load library"}
            </button>
            <button
              onClick={generate}
              disabled={loading !== null || !text.trim()}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading === "generate" ? "Generating…" : "Generate"}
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
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div className="p-6 border-b border-[#E5E7EB]">
            <h2 className="text-lg font-bold text-[#1F2937]">Formats</h2>
          </div>
          <div className="p-6 space-y-4">
            {Object.entries(result).map(([k, v]) => (
              <div key={k} className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">{k}</div>
                <div className="text-sm text-[#1F2937] mt-2 whitespace-pre-wrap">{String(v)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {libraryJson && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div className="p-6 border-b border-[#E5E7EB]">
            <h2 className="text-lg font-bold text-[#1F2937]">Library</h2>
          </div>
          <div className="p-6">
            <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{libraryJson}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
