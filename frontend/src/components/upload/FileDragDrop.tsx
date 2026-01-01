import { useMemo, useState } from "react";

type FileDragDropProps = {
  disabled?: boolean;
  accept?: string;
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
  helperText?: string;
};

export default function FileDragDrop({
  disabled,
  accept = "application/pdf,.pdf",
  multiple = true,
  onFilesSelected,
  helperText = "Multiple PDFs supported",
}: FileDragDropProps) {
  const [dragActive, setDragActive] = useState(false);

  const containerClass = useMemo(() => {
    return `rounded-2xl border-2 border-dashed p-6 transition-colors ${
      dragActive ? "border-primary-green bg-primary-green/5" : "border-[#E5E7EB] bg-[#F9FAFB]"
    }`;
  }, [dragActive]);

  return (
    <div
      className={containerClass}
      onDragEnter={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (disabled) return;

        const dropped = e.dataTransfer.files;
        if (dropped && dropped.length > 0) {
          onFilesSelected(Array.from(dropped));
        }
      }}
    >
      <div className="flex flex-col items-center text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5E7EB] flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#6B7280]" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-8m0 0l-3 3m3-3l3 3" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 16.5a4.5 4.5 0 00-3.5-4.4A6 6 0 004.2 13.2 4 4 0 006 21h10a4 4 0 004-4.5z" />
          </svg>
        </div>

        <div>
          <div className="text-sm font-semibold text-[#1F2937]">Drag & drop files here</div>
          <div className="text-xs text-[#6B7280]">{helperText}</div>
        </div>

        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="hidden"
          id="file-drag-drop-input"
          onChange={(e) => {
            const files = e.target.files;
            if (!files || files.length === 0) return;
            onFilesSelected(Array.from(files));
          }}
        />
        <label
          htmlFor="file-drag-drop-input"
          className={`cursor-pointer inline-flex items-center justify-center px-5 py-3 rounded-xl font-bold text-white shadow-lg shadow-primary-green/20 transition-colors ${
            disabled ? "bg-primary-green/70" : "bg-primary-green hover:bg-[#43A047]"
          }`}
        >
          Choose files
        </label>
      </div>
    </div>
  );
}
