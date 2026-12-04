export type EmbedStatus = "loading" | "slow" | "failed" | "timeout" | "ready";

export function watchFrame(frame: HTMLIFrameElement, src: string, options: {
  hostManaged?: boolean;
  onState: (state: EmbedStatus) => void;
  onProgress?: (state: {
    label?: string;
    progress?: number | null;
    detail?: string;
    phase: "pending" | "ready" | "failed";
    canContinue?: boolean;
    onContinue?: () => void;
    onRetry?: () => void;
  }) => void;
  onLoaded?: () => void;
  onNative?: () => void;
}): () => void;

export function retryVideo(video: HTMLVideoElement): void;
