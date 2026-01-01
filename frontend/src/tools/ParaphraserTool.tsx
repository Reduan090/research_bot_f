import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { researchService } from "../services/researchService";

export default function ParaphraserTool() {
  const navigate = useNavigate();

  const [style, setStyle] = useState<"academic" | "simple" | "technical" | "concise">("academic");
  const [sessionId, setSessionId] = useState("default");
  const [text, setText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string>("");

  const run = async () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);
    setOutput("");

    try {
      const sid = sessionId.trim();
      const data = await researchService.paraphrase({ text: trimmed, style, session_id: sid ? sid : undefined });
      setOutput(data.paraphrased ?? "");
    } catch {
      setError("Paraphrasing failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Paraphraser</h1>
          <p className="text-sm text-[#6B7280]">Endpoint: `POST /grammar-style/paraphrase`</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Inputs</h2>
          <p className="text-sm text-[#6B7280]">Uses <span className="font-semibold">POST /grammar-style/paraphrase</span>.</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as typeof style)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              <option value="academic">academic</option>
              <option value="simple">simple</option>
              <option value="technical">technical</option>
              <option value="concise">concise</option>
            </select>
            <div className="text-xs text-[#9CA3AF]">Controls the rewriting tone sent to the backend.</div>
          </div>

          <div className="lg:col-span-2 space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Session (optional)</label>
            <input
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            />
            <div className="text-xs text-[#9CA3AF]">Leave blank to let the backend decide a session context.</div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="Paste text to paraphrase"
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
            />
            <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>Tip: include enough context (2–3 sentences) for best results.</span>
              <span>{text.length} chars</span>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center justify-end">
            <button
              onClick={run}
              disabled={loading || !text.trim()}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Paraphrasing…" : "Paraphrase"}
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

      {output && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div className="p-6 border-b border-[#E5E7EB]">
            <h2 className="text-lg font-bold text-[#1F2937]">Output</h2>
          </div>
          <div className="p-6">
            <pre className="text-sm text-[#1F2937] whitespace-pre-wrap leading-relaxed">{output}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
