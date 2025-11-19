import { cn } from "@/lib/utils";
import { CloudUploadIcon, ImageIcon, Loader, XIcon } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";
import { UploaderState } from "./Uploader";

export function RenderEmptyState({ isDragActive }: { isDragActive: boolean }) {
  return (
    <div className="text-center">
      <div className="flex items-center mx-auto justify-center size-12 rounded-full bg-muted mb-4">
        <CloudUploadIcon
          className={cn(
            "size-6 text-muted-foreground",
            isDragActive && "text-primary"
          )}
        />
      </div>
      <p className="text-base font-semibold text-foreground">
        Drop your files here or{" "}
        <span className="text-primary font-bold cursor-pointer">
          click to upload
        </span>
      </p>
      <Button type="button" className="mt-4">
        Select file
      </Button>
    </div>
  );
}
export function RenderErrorState() {
  return (
    <div className=" text-center">
      <div className="flex items-center mx-auto justify-center size-12 rounded-full bg-destructive/30 mb-4">
        <ImageIcon className={cn("size-6 text-destructive")} />
      </div>
      <p className="text-base font-semibold">Upload Failed</p>
      <p className="text-xs text-muted-foreground mt-1">Something went wrong</p>
      <Button type="button" className="mt-4">
        Retry file selection
      </Button>
    </div>
  );
}

export function RenderUploadedState({
  deleteFile,
  fileState,
}: {
  deleteFile: () => void;
  fileState: UploaderState;
}) {
  return (
    <div className="">
      <Image
        src={fileState.objectUrl!}
        alt="Uploaded file"
        className="p-2 object-contain"
        fill
      />
      <Button
        onClick={(e) => {
          e.stopPropagation(); // منع فتح file picker
          deleteFile();
        }}
        variant="destructive"
        size={"icon"}
        type="button"
        disabled={fileState.isDeleting}
        className={cn("absolute top-4 right-4")}
      >
        {fileState.isDeleting ? (
          <>
            <span className="animate-spin">
              <Loader size={16} />
            </span>
          </>
        ) : (
          <>
            <XIcon className="size-4" />
          </>
        )}
      </Button>
    </div>
  );
}
