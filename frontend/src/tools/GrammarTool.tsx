import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { researchService } from "../services/researchService";

export default function GrammarTool() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<"check" | "paraphrase" | "refine" | "translate" | "chat">("check");
  const [style, setStyle] = useState<"academic" | "simple" | "technical" | "concise">("academic");
  const [sessionId, setSessionId] = useState("default");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string>("");

  const placeholder = useMemo(() => {
    switch (mode) {
      case "paraphrase":
        return "Paste text to paraphrase";
      case "refine":
        return "Paste text to refine";
      case "translate":
        return "Paste text to rewrite in 3 academic styles";
      case "chat":
        return "Ask the writing assistant (uses session memory)";
      default:
        return "Paste text to grammar-check";
    }
  }, [mode]);

  const run = async () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLoading(true);
    try {
      if (mode === "check") {
        const data = await researchService.grammarCheck({ text: trimmed, style, session_id: sessionId });
        const note = data.note ? `\n\nNote: ${String(data.note)}` : "";
        const score = data.readability_score !== undefined ? `\nReadability: ${String(data.readability_score)}` : "";
        setOutput(`${data.corrected_text}${score}${note}`.trim());
      } else if (mode === "paraphrase") {
        const data = await researchService.paraphrase({ text: trimmed, style, session_id: sessionId });
        setOutput(data.paraphrased ?? "");
      } else if (mode === "refine") {
        const data = await researchService.grammarRefine({ text: trimmed, style, session_id: sessionId });
        setOutput(data.refined ?? "");
      } else if (mode === "translate") {
        const data = await researchService.translateAcademicStyles({ text: trimmed, style, session_id: sessionId });
        setOutput(JSON.stringify(data, null, 2));
      } else {
        const data = await researchService.grammarChat({ session_id: sessionId, message: trimmed });
        setOutput(data.reply);
      }
    } catch {
      setError("Request failed. Please try again.");
      setOutput("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Grammar & Style</h1>
          <p className="text-sm text-[#6B7280]">Endpoints: `/grammar-style/*`</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Inputs</h2>
          <p className="text-sm text-[#6B7280]">Uses backend endpoints under <span className="font-semibold">/grammar-style</span>.</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              <option value="check">check</option>
              <option value="paraphrase">paraphrase</option>
              <option value="refine">refine</option>
              <option value="translate">translate</option>
              <option value="chat">chat</option>
            </select>
            <div className="text-xs text-[#9CA3AF]">All modes are powered by backend /grammar-style/* endpoints.</div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as typeof style)}
              disabled={mode === "chat"}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] disabled:opacity-70"
            >
              <option value="academic">academic</option>
              <option value="simple">simple</option>
              <option value="technical">technical</option>
              <option value="concise">concise</option>
            </select>
            <div className="text-xs text-[#9CA3AF]">Disabled for chat (backend ignores style in chat).</div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Session</label>
            <input
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            />
            <div className="text-xs text-[#9CA3AF]">Used by the backend to keep chat memory and style context.</div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder={placeholder}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
            />
          </div>

          <div className="lg:col-span-3 flex items-center justify-end">
            <button
              onClick={run}
              disabled={loading || !text.trim()}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Running…" : "Run"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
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
