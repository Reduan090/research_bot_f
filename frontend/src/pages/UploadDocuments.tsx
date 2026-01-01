import { useMemo, useState } from "react";

import type { UploadResponse } from "../api/upload";
import { uploadPdfs } from "../api/upload";
import FileDragDrop from "../components/upload/FileDragDrop";

function isPdf(file: File) {
  const nameOk = file.name.toLowerCase().endsWith(".pdf");
  const typeOk = !file.type || file.type === "application/pdf";
  return nameOk && typeOk;
}

export default function UploadDocuments() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const invalidFiles = useMemo(() => selectedFiles.filter((f) => !isPdf(f)), [selectedFiles]);

  const filenames = useMemo(() => selectedFiles.map((f) => f.name), [selectedFiles]);

  const handleUpload = async () => {
    if (uploading) return;

    if (selectedFiles.length === 0) {
      setError("Please select at least one PDF.");
      return;
    }

    if (invalidFiles.length > 0) {
      setError(`Only PDF files are allowed. Invalid: ${invalidFiles.map((f) => f.name).join(", ")}`);
      return;
    }

    setError(null);
    setResult(null);
    setUploading(true);

    try {
      const data = await uploadPdfs(selectedFiles);
      setResult(data);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Upload failed";
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Upload Documents</h1>
          <p className="text-sm text-[#6B7280]">Upload multiple PDFs to build your research context.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedFiles([]);
            setResult(null);
            setError(null);
          }}
          className="text-sm font-bold text-primary-green hover:underline"
        >
          Clear
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-bold text-[#1F2937]">Select PDFs</h2>
          <p className="text-sm text-[#6B7280]">Drag & drop files here, or choose from your device.</p>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl">
              <div className="text-sm font-semibold text-red-700">{error}</div>
            </div>
          )}

          {result && (
            <div className="p-4 bg-primary-green/5 border border-primary-green/10 rounded-xl space-y-3">
              <div className="text-sm font-semibold text-[#1F2937]">Upload complete</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                  <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Documents</div>
                  <div className="text-lg font-extrabold text-[#1F2937]">{String(result.document_count ?? "—")}</div>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                  <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Chunks Added</div>
                  <div className="text-lg font-extrabold text-[#1F2937]">{String(result.chunks_added ?? "—")}</div>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                  <div className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest">Status</div>
                  <div className="text-sm font-semibold text-[#1F2937]">{String(result.message ?? "Success")}</div>
                </div>
              </div>

              {Array.isArray(result.filenames) && result.filenames.length > 0 && (
                <div className="bg-white rounded-xl border border-[#E5E7EB]">
                  <div className="px-4 py-3 border-b border-[#E5E7EB]">
                    <div className="text-sm font-bold text-[#1F2937]">Filenames</div>
                  </div>
                  <div className="max-h-44 overflow-auto p-4">
                    <ul className="space-y-1">
                      {result.filenames.map((name) => (
                        <li key={name} className="text-sm text-[#374151] truncate">
                          {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            className="space-y-4"
          >
            <FileDragDrop
              disabled={uploading}
              accept="application/pdf,.pdf"
              multiple
              onFilesSelected={(files) => {
                setSelectedFiles(files);
              }}
              helperText="Multiple PDFs supported"
            />

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl font-bold border border-[#E5E7EB] bg-white text-[#1F2937] hover:bg-[#F9FAFB] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB]">
            <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-[#1F2937]">Selected filenames</div>
                <div className="text-xs text-[#6B7280]">{selectedFiles.length} file(s)</div>
              </div>
              {invalidFiles.length > 0 && (
                <div className="text-xs font-semibold text-red-700">Contains non-PDF file(s)</div>
              )}
            </div>

            <div className="max-h-48 overflow-auto p-5">
              {filenames.length === 0 ? (
                <div className="text-sm text-[#6B7280]">No files selected yet.</div>
              ) : (
                <ul className="space-y-2">
                  {selectedFiles.map((file) => (
                    <li
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1F2937] truncate">{file.name}</div>
                        <div className="text-xs text-[#6B7280]">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                      </div>
                      <div className={`text-xs font-bold ${isPdf(file) ? "text-primary-green" : "text-red-600"}`}>
                        {isPdf(file) ? "PDF" : "Invalid"}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="text-xs text-[#9CA3AF]">
            Backend: <span className="font-mono">POST /upload</span> (multipart/form-data, field: <span className="font-mono">files[]</span>)
          </div>
        </div>
      </div>
    </div>
  );
}
