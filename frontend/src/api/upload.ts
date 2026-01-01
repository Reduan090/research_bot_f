import api from "./client";

export type UploadResponse = {
  message?: string;
  document_count?: number;
  chunks_added?: number;
  filenames?: string[];
  [key: string]: unknown;
};

export async function uploadPdfs(files: File[] | FileList): Promise<UploadResponse> {
  const fileArray = Array.isArray(files) ? files : Array.from(files);

  const formData = new FormData();
  for (const file of fileArray) {
    // Backend supports both; spec asks for files[]
    formData.append("files[]", file);
  }

  const { data } = await api.post<UploadResponse>("/upload/", formData);
  return data;
}
