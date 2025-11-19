// components/file-uploader/Uploader.tsx
"use client";

import { FileRejection, useDropzone } from "react-dropzone";
import { useCallback, useState } from "react";
import { Card, CardContent } from "../ui/card";
import { cn } from "@/lib/utils";
import {
  RenderEmptyState,
  RenderErrorState,
  RenderUploadedState,
} from "./RenderState";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { useConstructUrl } from "@/hooks/use-construct-url";

export interface UploaderState {
  id: string | null;
  file: File | null;
  uploading: boolean;
  progress: number;
  key?: string;
  url?: string;
  isDeleting: boolean;
  error: boolean;
  objectUrl?: string;
  fileType: "image" | "video";
}

interface iAppProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function Uploader({ value, onChange }: iAppProps) {
  const fileUrl = useConstructUrl(value || "");
  const [fileState, setFileState] = useState<UploaderState>({
    error: false,
    file: null,
    id: null,
    uploading: false,
    progress: 0,
    isDeleting: false,
    fileType: "image",
    key: value,
    objectUrl: fileUrl,
  });

  async function uploadFile(file: File) {
    setFileState((prev) => ({ ...prev, uploading: true, progress: 0 }));

    try {
      const formData = new FormData();
      formData.append("file", file);

      // استخدام XMLHttpRequest للـ progress tracking
      const result = await new Promise<{ key: string; url: string }>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();

          // تتبع الـ upload progress
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percentComplete = Math.round(
                (event.loaded / event.total) * 100
              );

              setFileState((prev) => ({
                ...prev,
                progress: percentComplete,
              }));
            }
          };

          xhr.onload = () => {
            if (xhr.status === 200) {
              try {
                const response = JSON.parse(xhr.responseText);

                resolve(response);
              } catch {
                reject(new Error("Failed to parse response"));
              }
            } else {
              try {
                const errorResponse = JSON.parse(xhr.responseText);
                reject(new Error(errorResponse.error || "Upload failed"));
              } catch {
                reject(new Error(`Upload failed with status ${xhr.status}`));
              }
            }
          };

          xhr.onerror = () => {
            reject(new Error("Network error occurred"));
          };

          xhr.onabort = () => {
            reject(new Error("Upload was aborted"));
          };

          xhr.open("POST", "/api/s3/upload");
          xhr.send(formData);
        }
      );

      // Update state with result
      setFileState((prev) => ({
        ...prev,
        progress: 100,
        uploading: false,
        key: result.key,
        url: result.url,
      }));

      onChange?.(result.key);

      toast.success("File uploaded successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
      setFileState((prev) => ({
        ...prev,
        progress: 0,
        error: true,
        uploading: false,
      }));
    }
  }

  async function deleteFile() {
    if (!fileState.key) return;

    setFileState((prev) => ({ ...prev, isDeleting: true }));

    try {
      console.log("🗑️ Deleting file:", fileState.key);

      const response = await fetch("/api/s3/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: fileState.key }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Delete failed");
      }

      // Reset state
      if (fileState.objectUrl) {
        URL.revokeObjectURL(fileState.objectUrl);
      }

      setFileState({
        error: false,
        file: null,
        id: null,
        uploading: false,
        progress: 0,
        isDeleting: false,
        fileType: "image",
      });
      onChange?.("");

      toast.success("File deleted successfully!");
    } catch (error) {
      console.error("❌ Delete error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete file"
      );
      setFileState((prev) => ({ ...prev, isDeleting: false }));
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      setFileState({
        file: file,
        uploading: false,
        progress: 0,
        objectUrl: URL.createObjectURL(file),
        error: false,
        id: uuidv4(),
        isDeleting: false,
        fileType: "image",
      });

      uploadFile(file);
    }
  }, []);

  function rejectedFiles(fileRejection: FileRejection[]) {
    if (fileRejection.length) {
      const tooManyFiles = fileRejection.find(
        (rejection) => rejection.errors[0].code === "too-many-files"
      );
      const fileTooBig = fileRejection.find(
        (rejection) => rejection.errors[0].code === "file-too-large"
      );

      if (fileTooBig) {
        toast.error("File is too big, max size is 5MB.");
        return;
      }

      if (tooManyFiles) {
        toast.error("Too many files selected, max is 1 file.");
        return;
      }

      toast.error("File rejected. Please try another file.");
    }
  }

  function renderContent() {
    if (fileState.uploading) {
      return (
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="w-full max-w-xs">
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
              <div
                className="bg-primary h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${fileState.progress}%` }}
              ></div>
            </div>
          </div>
          <h1 className="text-sm font-medium">
            Uploading... {fileState.progress}%
          </h1>
          {fileState.objectUrl && (
            <img
              src={fileState.objectUrl}
              alt="Preview"
              className="max-w-full max-h-32 rounded opacity-50"
            />
          )}
        </div>
      );
    }

    if (fileState.error) {
      return <RenderErrorState />;
    }

    if (fileState.objectUrl && fileState.key) {
      return (
        <div className="flex flex-col items-center gap-3 w-full">
          <RenderUploadedState fileState={fileState} deleteFile={deleteFile} />
        </div>
      );
    }

    return <RenderEmptyState isDragActive={isDragActive} />;
  }

  // تحديد إذا كان الـ dropzone متاح
  const isDropzoneDisabled =
    fileState.uploading || fileState.isDeleting || !!fileState.key;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    multiple: false,
    maxSize: 5 * 1024 * 1024, // 5 MB
    onDropRejected: rejectedFiles,
    disabled: isDropzoneDisabled, // تعطيل الـ dropzone بعد الرفع
  });

  return (
    <Card
      {...getRootProps()}
      className={cn(
        "relative border-2 border-dashed transition-colors duration-200 ease-in-out w-full h-64",
        isDragActive
          ? "border-primary bg-primary/10 border-solid"
          : "border-border hover:border-primary",
        (fileState.uploading || fileState.isDeleting) &&
          "pointer-events-none opacity-75",
        fileState.key && "border-solid border-green-500 hover:border-green-500"
      )}
    >
      <CardContent className="flex items-center justify-center h-full w-full p-4">
        <input
          {...getInputProps()}
          disabled={isDropzoneDisabled} // تعطيل الـ input بعد الرفع
        />
        {renderContent()}
      </CardContent>
    </Card>
  );
}
