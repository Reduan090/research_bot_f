import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  researchService,
  type AiWriterFullPaperResponse,
  type AiWriterOutlineResponse,
  type AiWriterSectionResponse,
} from "../services/researchService";

type Mode =
  | "outline"
  | "section"
  | "full-paper"
  | "refine"
  | "expand"
  | "keywords"
  | "abstract"
  | "conclusion";

export default function AiWriterTool() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>("full-paper");
  const [topic, setTopic] = useState("");
  const [depth, setDepth] = useState<"short" | "medium" | "long">("medium");
  const [sectionTitle, setSectionTitle] = useState("Introduction");
  const [words, setWords] = useState(500);
  const [wordsPerSection, setWordsPerSection] = useState(600);
  const [useDocs, setUseDocs] = useState(true);
  const [inputText, setInputText] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string>("");
  const [exporting, setExporting] = useState<null | "pdf" | "docx">(null);

  const canRun = useMemo(() => {
    if (loading) return false;
    if (mode === "outline" || mode === "section" || mode === "full-paper") {
      return Boolean(topic.trim());
    }
    return Boolean(inputText.trim());
  }, [inputText, loading, mode, topic]);

  const outputTitle = useMemo(() => {
    const trimmedTopic = topic.trim();
    if (mode === "full-paper" && trimmedTopic) return trimmedTopic;
    return "AI Writer Output";
  }, [mode, topic]);

  const outputForExport = useMemo(() => {
    if (!output.trim()) return null;
    if (mode === "full-paper" || mode === "section") return output;
    return null;
  }, [mode, output]);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const run = async () => {
    const trimmedTopic = topic.trim();
    const trimmedText = inputText.trim();
    if (!canRun) return;

    setError(null);
    setLoading(true);
    setOutput("");

    try {
      if (mode === "outline") {
        const data: AiWriterOutlineResponse = await researchService.aiWriterOutline({
          topic: trimmedTopic,
          depth,
        });
        if (Array.isArray(data.outline) && data.outline.length > 0) {
          setOutput(data.outline.map((line) => `- ${line}`).join("\n"));
        } else {
          setOutput(JSON.stringify(data, null, 2));
        }
      } else if (mode === "section") {
        const data: AiWriterSectionResponse = await researchService.aiWriterSection({
          topic: trimmedTopic,
          section_title: sectionTitle,
          words,
          use_docs: useDocs,
        });
        if (data?.content) {
          setOutput(data.content);
        } else {
          setOutput(JSON.stringify(data, null, 2));
        }
      } else {
        if (mode === "full-paper") {
          const data: AiWriterFullPaperResponse = await researchService.aiWriterFullPaper({
            topic: trimmedTopic,
            words_per_section: wordsPerSection,
            use_docs: useDocs,
          });
          setOutput(data.paper);
        } else if (mode === "refine") {
          const data = await researchService.aiWriterRefine(trimmedText);
          setOutput(data.refined ?? JSON.stringify(data, null, 2));
        } else if (mode === "expand") {
          const data = await researchService.aiWriterExpand(trimmedText);
          setOutput(data.expanded ?? JSON.stringify(data, null, 2));
        } else if (mode === "keywords") {
          const data = await researchService.aiWriterKeywords(trimmedText);
          if (Array.isArray(data.keywords)) {
            setOutput(data.keywords.map((k) => `- ${k}`).join("\n"));
          } else {
            setOutput(JSON.stringify(data, null, 2));
          }
        } else if (mode === "abstract") {
          const data = await researchService.aiWriterAbstract(trimmedText);
          setOutput(data.abstract ?? JSON.stringify(data, null, 2));
        } else {
          const data = await researchService.aiWriterConclusion(trimmedText);
          setOutput(data.conclusion ?? JSON.stringify(data, null, 2));
        }
      }
    } catch {
      setError("AI writer request failed. Make sure Ollama is running, then try again.");
    } finally {
      setLoading(false);
    }
  };

  const exportOutput = async (kind: "pdf" | "docx") => {
    if (!outputForExport || exporting) return;
    setError(null);
    setExporting(kind);
    try {
      const title = outputTitle;
      const content = outputForExport;
      const blob =
        kind === "pdf"
          ? await researchService.aiWriterExportPdf({ title, content })
          : await researchService.aiWriterExportDocx({ title, content });
      const safeBase = title.trim().replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80) || "ai-writer";
      downloadBlob(blob, `${safeBase}.${kind}`);
    } catch {
      setError("Export failed. Try again.");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">AI Writer</h1>
          <p className="text-sm text-[#6B7280]">Endpoints: `/ai-writer/*`</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="text-sm font-bold text-primary-green hover:underline">
          Back to dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Inputs</h2>
          <p className="text-sm text-[#6B7280]">Uses backend endpoints under <span className="font-semibold">/ai-writer</span>.</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#374151]">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
              className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
            >
              <option value="outline">outline</option>
              <option value="section">section</option>
              <option value="full-paper">full-paper</option>
              <option value="refine">refine (text)</option>
              <option value="expand">expand (text)</option>
              <option value="keywords">keywords (text)</option>
              <option value="abstract">abstract (text)</option>
              <option value="conclusion">conclusion (text)</option>
            </select>
          </div>

          {(mode === "outline" || mode === "section" || mode === "full-paper") && (
            <div className="lg:col-span-2 space-y-2">
              <label className="block text-sm font-semibold text-[#374151]">Topic</label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Federated learning for medical imaging"
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
              />
              <div className="text-xs text-[#9CA3AF]">Required for outline/section/full-paper.</div>
            </div>
          )}

          {mode === "outline" && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#374151]">Depth</label>
              <select
                value={depth}
                onChange={(e) => setDepth(e.target.value as typeof depth)}
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
              >
                <option value="short">short</option>
                <option value="medium">medium</option>
                <option value="long">long</option>
              </select>
            </div>
          )}

          {mode === "section" && (
            <>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#374151]">Section title</label>
                <input
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#374151]">Words</label>
                <input
                  type="number"
                  value={words}
                  onChange={(e) => setWords(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
                />
                <div className="text-xs text-[#9CA3AF]">Backend accepts an optional word target.</div>
              </div>
            </>
          )}

          {mode === "full-paper" && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#374151]">Words per section</label>
              <input
                type="number"
                value={wordsPerSection}
                onChange={(e) => setWordsPerSection(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
              />
              <div className="text-xs text-[#9CA3AF]">Backend accepts an optional per-section target.</div>
            </div>
          )}

          {(mode === "section" || mode === "full-paper") && (
            <div className="flex items-center gap-3 lg:col-span-2">
              <input
                id="useDocs"
                type="checkbox"
                checked={useDocs}
                onChange={(e) => setUseDocs(e.target.checked)}
                className="w-5 h-5 rounded border-[#E5E7EB] text-primary-green focus:ring-primary-green"
              />
              <label htmlFor="useDocs" className="text-sm font-semibold text-[#374151]">
                Use uploaded PDFs (RAG)
              </label>
            </div>
          )}

          {mode !== "outline" && mode !== "section" && mode !== "full-paper" && (
            <div className="lg:col-span-3 space-y-2">
              <label className="block text-sm font-semibold text-[#374151]">Text</label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={8}
                placeholder="Paste text to process"
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
              />
              <div className="text-xs text-[#9CA3AF]">Used for refine/expand/keywords/abstract/conclusion.</div>
            </div>
          )}

          <div className="lg:col-span-3 flex items-center justify-end">
            <button
              onClick={run}
              disabled={!canRun}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Running…" : "Generate"}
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
            <div className="flex items-start justify-between gap-6">
              <div>
                <h2 className="text-lg font-bold text-[#1F2937]">Output</h2>
                {outputForExport && <p className="text-sm text-[#6B7280]">Export uses <span className="font-semibold">/ai-writer/export</span>.</p>}
              </div>
              {outputForExport && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => exportOutput("pdf")}
                    disabled={exporting !== null}
                    className="text-sm font-bold text-primary-green hover:underline disabled:opacity-70"
                  >
                    {exporting === "pdf" ? "Exporting PDF…" : "Export PDF"}
                  </button>
                  <button
                    onClick={() => exportOutput("docx")}
                    disabled={exporting !== null}
                    className="text-sm font-bold text-primary-green hover:underline disabled:opacity-70"
                  >
                    {exporting === "docx" ? "Exporting DOCX…" : "Export DOCX"}
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="p-6">
            <pre className="text-sm text-[#1F2937] whitespace-pre-wrap leading-relaxed">{output}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
