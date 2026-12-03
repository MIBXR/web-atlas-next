export type EmbedStatus = "loading" | "slow" | "failed" | "timeout" | "ready";

export function watchFrame(frame: HTMLIFrameElement, src: string, options: {
  onState: (state: EmbedStatus) => void;
  onLoaded?: () => void;
}): () => void;

export function retryVideo(video: HTMLVideoElement): void;
