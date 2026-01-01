import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  researchService,
  type PlagiarismCheckResponse,
  type PlagiarismDirectCompareRequest,
} from "../services/researchService";
import PlagiarismHighlighter from "../components/PlagiarismHighlighter";
import PlagiarismMeter from "../components/PlagiarismMeter";

export default function PlagiarismTool() {
  const navigate = useNavigate();

  type TabKey = "upload" | "sentence" | "compare" | "paragraph" | "paraphrase" | "full";

  const [pdf, setPdf] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [text2, setText2] = useState("");
  const [threshold, setThreshold] = useState(0.7);
  const [activeTab, setActiveTab] = useState<TabKey>("upload");
  const [busy, setBusy] = useState<null | TabKey>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [sentenceResult, setSentenceResult] = useState<PlagiarismCheckResponse | null>(null);
  const [paragraphResult, setParagraphResult] = useState<Record<string, unknown> | null>(null);
  const [paraphraseResult, setParaphraseResult] = useState<Record<string, unknown> | null>(null);
  const [compareResult, setCompareResult] = useState<Record<string, unknown> | null>(null);
  const [fullScan, setFullScan] = useState<Record<string, unknown> | null>(null);

  const clamp01 = (val: number) => Math.min(1, Math.max(0, val));

  const safeThreshold = useMemo(() => clamp01(Number.isFinite(threshold) ? threshold : 0.7), [threshold]);

  const setBusyTab = (tab: TabKey) => {
    setError(null);
    setStatus(null);
    setBusy(tab);
  };

  const endBusy = () => setBusy(null);

  const selectPdf = (file: File | null) => {
    setError(null);
    setStatus(null);
    if (!file) {
      setPdf(null);
      return;
    }
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setPdf(null);
      setError("Only PDF files are allowed.");
      return;
    }
    setPdf(file);
  };

  // =================== PDF Upload ===================
  const uploadPdf = async () => {
    if (!pdf || busy) return;
    setBusyTab("upload");
    try {
      await researchService.plagiarismUploadPdf(pdf);
      setStatus(`Uploaded & indexed: ${pdf.name}`);
    } catch {
      setError("Upload failed. Please try another PDF.");
    } finally {
      endBusy();
    }
  };

  // =================== Sentence Check ===================
  const runSentenceCheck = async () => {
    if (!text.trim() || busy) return;
    setBusyTab("sentence");
    try {
      const result = await researchService.plagiarismCheck({ text, threshold: safeThreshold });
      setSentenceResult(result);
      setStatus("Scan complete.");
    } catch {
      setError("Sentence scan failed. Upload at least one PDF first, then try again.");
      setSentenceResult(null);
    } finally {
      endBusy();
    }
  };

  // =================== Direct Comparison ===================
  const runDirectCompare = async () => {
    if (!text.trim() || !text2.trim() || busy) return;
    setBusyTab("compare");
    try {
      const payload: PlagiarismDirectCompareRequest = { text1: text, text2 };
      const result = await researchService.directCompare(payload);
      setCompareResult(result);
      setStatus("Comparison complete.");
    } catch {
      setError("Direct compare failed (backend may not support this endpoint yet).");
      setCompareResult(null);
    } finally {
      endBusy();
    }
  };

  // =================== Paragraph Scan ===================
  const runParagraphCheck = async () => {
    if (!text.trim() || busy) return;
    setBusyTab("paragraph");
    try {
      const result = await researchService.plagiarismParagraph({ text, threshold: safeThreshold });
      setParagraphResult(result);
      setStatus("Paragraph scan complete.");
    } catch {
      setError("Paragraph scan failed (backend may not support this endpoint yet).");
      setParagraphResult(null);
    } finally {
      endBusy();
    }
  };

  // =================== Paraphrasing ===================
  const runParaphraseCheck = async () => {
    if (!text.trim() || busy) return;
    setBusyTab("paraphrase");
    try {
      const result = await researchService.paraphraseCheck({ text });
      setParaphraseResult(result);
      setStatus("Paraphrase detection complete.");
    } catch {
      setError("Paraphrase detection failed (backend may not support this endpoint yet).");
      setParaphraseResult(null);
    } finally {
      endBusy();
    }
  };

  // =================== Full Scan ===================
  const runFullScan = async () => {
    if (!text.trim() || busy) return;
    setBusyTab("full");
    try {
      const result = await researchService.comprehensive({ text, threshold: safeThreshold });
      setFullScan(result);
      setStatus("Full scan complete.");
    } catch {
      setError("Full scan failed (backend may not support this endpoint yet).");
      setFullScan(null);
    } finally {
      endBusy();
    }
  };

  // =================== Export PDF ===================
  const exportPDF = async () => {
    if (!sentenceResult || busy) return;
    setError(null);
    setStatus(null);
    try {
      const payload = {
        originality: sentenceResult.originality_score,
        plagiarism_percent: sentenceResult.plagiarism_percent,
        matches: sentenceResult.matches,
        sentences: sentenceResult.sentences,
      };
      const res = await researchService.exportReport(payload);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "Plagiarism_Report.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Report downloaded.");
    } catch {
      setError("Export failed (backend may not support this endpoint yet).");
    }
  };

  const tabs: Array<{ key: TabKey; label: string; description: string }> = [
    { key: "upload", label: "Upload PDF", description: "Index PDFs for matching." },
    { key: "sentence", label: "Sentence Check", description: "Highlights sentence-level similarity." },
    { key: "compare", label: "Compare Texts", description: "Direct similarity between two texts." },
    { key: "paragraph", label: "Paragraph Scan", description: "Paragraph-level matching (if supported)." },
    { key: "paraphrase", label: "Paraphrasing", description: "Detect paraphrasing patterns (if supported)." },
    { key: "full", label: "Full Scan", description: "Comprehensive scan (if supported)." },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Plagiarism Toolkit</h1>
          <p className="text-sm text-[#6B7280]">Backend: <span className="font-semibold">/plagiarism/*</span></p>
        </div>
        <button
          onClick={()=>navigate("/dashboard")}
          className="text-primary-green font-bold hover:underline"
        >
          Back
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-4 border-b border-[#E5E7EB]">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const active = t.key === activeTab;
              return (
                <button
                  key={t.key}
                  onClick={() => {
                    setActiveTab(t.key);
                    setError(null);
                    setStatus(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                    active
                      ? "bg-primary-green text-white border-primary-green"
                      : "bg-white text-[#374151] border-[#E5E7EB] hover:border-primary-green"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className="text-sm text-[#6B7280] mt-2">{tabs.find((t) => t.key === activeTab)?.description}</div>
        </div>

        <div className="p-6 space-y-4">
          {status && (
            <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
              <p className="text-sm font-medium text-green-800">{status}</p>
            </div>
          )}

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

          {busy && (
            <div className="p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl">
              <p className="text-sm font-medium text-[#4B5563]">Working…</p>
            </div>
          )}

          {activeTab === "upload" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-[#374151] mb-2">PDF</label>
                <input type="file" accept="application/pdf,.pdf" onChange={(e) => selectPdf(e.target.files?.[0] ?? null)} />
                {pdf && <div className="text-xs text-[#9CA3AF] mt-2">Selected: {pdf.name}</div>}
              </div>
              <button
                onClick={uploadPdf}
                disabled={!pdf || busy !== null}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "upload" ? "Uploading…" : "Upload & Index"}
              </button>
              <div className="text-xs text-[#9CA3AF]">Backend endpoint: POST /plagiarism/upload-pdf</div>
            </div>
          )}

          {(activeTab === "sentence" || activeTab === "paragraph" || activeTab === "paraphrase" || activeTab === "full") && (
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#374151]">Text</label>
              <textarea
                rows={8}
                className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
                placeholder="Paste text to analyze"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
          )}

          {(activeTab === "sentence" || activeTab === "paragraph" || activeTab === "full") && (
            <div className="flex items-center gap-4">
              <label className="text-sm font-semibold text-[#374151]">Threshold</label>
              <input
                type="number"
                min={0}
                max={1}
                step={0.01}
                value={safeThreshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-28 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937]"
              />
              <div className="text-xs text-[#9CA3AF]">Clamped to 0–1 to match backend.</div>
            </div>
          )}

          {activeTab === "sentence" && (
            <div className="space-y-4">
              <button
                onClick={runSentenceCheck}
                disabled={busy !== null || !text.trim()}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "sentence" ? "Scanning…" : "Run sentence scan"}
              </button>
              <div className="text-xs text-[#9CA3AF]">Backend endpoint: POST /plagiarism/check</div>

              {sentenceResult && (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Status</div>
                      <div className="text-lg font-bold text-[#1F2937]">{sentenceResult.status}</div>
                    </div>
                    <button
                      onClick={exportPDF}
                      disabled={busy !== null}
                      className="text-sm font-bold text-primary-green hover:underline disabled:opacity-70"
                    >
                      Download PDF report
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                      <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Originality</div>
                      <div className="text-2xl font-bold text-[#1F2937] mt-2">{sentenceResult.originality_score.toFixed(2)}%</div>
                    </div>
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                      <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Plagiarism</div>
                      <div className="text-2xl font-bold text-[#1F2937] mt-2">{sentenceResult.plagiarism_percent.toFixed(2)}%</div>
                    </div>
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                      <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Matches</div>
                      <div className="text-2xl font-bold text-[#1F2937] mt-2">{sentenceResult.matches.length}</div>
                    </div>
                  </div>

                  <PlagiarismMeter score={sentenceResult.plagiarism_percent} />

                  <div>
                    <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-2">Heatmap highlight</div>
                    <PlagiarismHighlighter sentences={sentenceResult.sentences} />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "compare" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#374151]">Text A</label>
                  <textarea
                    rows={8}
                    className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
                    placeholder="Source text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#374151]">Text B</label>
                  <textarea
                    rows={8}
                    className="w-full px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white focus:border-primary-green focus:ring-4 focus:ring-primary-green/5 outline-none text-[#1F2937] resize-none"
                    placeholder="Text to compare"
                    value={text2}
                    onChange={(e) => setText2(e.target.value)}
                  />
                </div>
              </div>
              <button
                onClick={runDirectCompare}
                disabled={busy !== null || !text.trim() || !text2.trim()}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "compare" ? "Comparing…" : "Compare"}
              </button>

              {compareResult && (
                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                  <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Result</div>
                  <pre className="text-xs text-[#4B5563] whitespace-pre-wrap mt-2">{JSON.stringify(compareResult, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === "paragraph" && (
            <div className="space-y-4">
              <button
                onClick={runParagraphCheck}
                disabled={busy !== null || !text.trim()}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "paragraph" ? "Scanning…" : "Run paragraph scan"}
              </button>
              {paragraphResult && (
                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                  <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{JSON.stringify(paragraphResult, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === "paraphrase" && (
            <div className="space-y-4">
              <button
                onClick={runParaphraseCheck}
                disabled={busy !== null || !text.trim()}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "paraphrase" ? "Detecting…" : "Detect paraphrasing"}
              </button>
              {paraphraseResult && (
                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                  <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{JSON.stringify(paraphraseResult, null, 2)}</pre>
                </div>
              )}
            </div>
          )}

          {activeTab === "full" && (
            <div className="space-y-4">
              <button
                onClick={runFullScan}
                disabled={busy !== null || !text.trim()}
                className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {busy === "full" ? "Scanning…" : "Run full scan"}
              </button>
              {fullScan && (
                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4">
                  <pre className="text-xs text-[#4B5563] whitespace-pre-wrap">{JSON.stringify(fullScan, null, 2)}</pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
