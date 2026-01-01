// frontend/src/components/DocumentUpload.tsx
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Upload, FileText } from "lucide-react";
import { AxiosError } from "axios";
import { researchService } from "../services/researchService";
import type { Document } from "../types";

export default function DocumentUpload() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const selectedFiles = useMemo(() => (files ? Array.from(files) : []), [files]);

  const invalidFiles = useMemo(() => {
    return selectedFiles.filter((file) => {
      const nameOk = file.name.toLowerCase().endsWith(".pdf");
      const typeOk = !file.type || file.type === "application/pdf";
      return !(nameOk && typeOk);
    });
  }, [selectedFiles]);

  const handleUpload = async () => {
    if (!files || files.length === 0) return;

    setStatus(null);

    // Backend rule: only PDFs accepted.
    if (invalidFiles.length > 0) {
      setStatus({
        type: "error",
        message: `Only PDF files are allowed. Invalid: ${invalidFiles.map((f) => f.name).join(", ")}`,
      });
      return;
    }

    setUploading(true);

    try {
      const response = await researchService.uploadDocuments(files);
      const count = typeof response.document_count === "number" ? response.document_count : undefined;
      setStatus({
        type: "success",
        message: `Uploaded and processed ${count ?? files.length} document(s).`,
      });

      const newDocs: Document[] = Array.from(files).map((file) => ({
        filename: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString(),
      }));
      setDocuments((prev) => [...prev, ...newDocs]);
    } catch (error: unknown) {
      console.error("Upload error:", error);

      let errorMessage = "Upload failed";
      const axiosError = error as AxiosError<{ detail?: unknown }>;
      const detail = axiosError.response?.data?.detail;

      if (typeof detail === "string") {
        errorMessage = detail;
      } else if (Array.isArray(detail)) {
        const messages = detail
          .map((d) => (typeof d === "object" && d !== null && "msg" in d ? (d as { msg?: unknown }).msg : undefined))
          .filter((msg): msg is string => typeof msg === "string");
        if (messages.length > 0) errorMessage = messages.join(", ");
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }

      setStatus({ type: "error", message: errorMessage });
    } finally {
      setUploading(false);
      setFiles(null);
    }
  };

  const handleDelete = (filename: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.filename !== filename));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
        <div className="p-6 border-b border-[#E5E7EB] flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#1F2937]">Upload PDFs</h3>
            <p className="text-sm text-[#6B7280]">Only PDF files are accepted by the backend.</p>
          </div>
          <Link
            to="/upload-documents"
            className="text-sm font-bold text-primary-green hover:underline whitespace-nowrap"
          >
            Open uploader
          </Link>
        </div>

        <div className="p-6 space-y-4">
          {status && (
            <div
              className={`p-4 rounded-xl border ${
                status.type === "success"
                  ? "bg-primary-green/5 border-primary-green/10"
                  : "bg-red-50 border-red-100"
              }`}
            >
              <p className={`text-sm font-medium ${status.type === "success" ? "text-[#1F2937]" : "text-red-700"}`}>{status.message}</p>
            </div>
          )}

          <div className="border-2 border-dashed border-[#E5E7EB] rounded-xl p-6 text-center">
            <Upload className="w-10 h-10 mx-auto text-[#9CA3AF] mb-3" />
            <input
              type="file"
              multiple
              accept="application/pdf,.pdf"
              onChange={(e) => setFiles(e.target.files)}
              className="hidden"
              id="file-upload"
              disabled={uploading}
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer inline-block bg-primary-green hover:bg-[#43A047] text-white font-bold px-5 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20"
            >
              Choose PDFs
            </label>

            {selectedFiles.length > 0 && (
              <div className="mt-4 text-sm text-[#6B7280]">
                Selected: {selectedFiles.length} file(s)
                {invalidFiles.length > 0 && (
                  <div className="mt-1 text-sm text-red-700 font-medium">Invalid (not PDF): {invalidFiles.map((f) => f.name).join(", ")}</div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end">
            <button
              onClick={handleUpload}
              disabled={!files || uploading || invalidFiles.length > 0}
              className="bg-primary-green hover:bg-[#43A047] text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-green/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {uploading ? "Uploading…" : "Upload documents"}
            </button>
          </div>
        </div>
      </div>

      {documents.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div className="p-6 border-b border-[#E5E7EB]">
            <h3 className="text-lg font-bold text-[#1F2937]">Uploaded Documents ({documents.length})</h3>
          </div>

          <div className="p-6 space-y-3">
            {documents.map((doc) => (
              <div key={doc.filename} className="flex items-center justify-between gap-4 p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-primary-green flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1F2937] truncate">{doc.filename}</p>
                    <p className="text-xs text-[#6B7280]">
                      {(doc.size / 1024 / 1024).toFixed(2)} MB • {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleDelete(doc.filename)} className="text-sm font-bold text-red-600 hover:underline">
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}