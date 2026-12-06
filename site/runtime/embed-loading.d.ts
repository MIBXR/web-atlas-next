export type EmbedStatus = "pending" | "loading" | "slow" | "stalled" | "ready" | "degraded" | "failed";

export interface LoadRetry {
  attempt: number;
  bypassCache: boolean;
}

export interface EmbedProgress {
  mode?: "host";
  phase: EmbedStatus;
  label?: string;
  detail?: string;
  progress?: number | null;
  completed?: number;
  total?: number;
  loaded?: number;
  attempt?: number;
  canContinue?: boolean;
  retryable?: boolean;
  bypassCache?: boolean;
  onContinue?: (options?: LoadRetry) => void;
  onRetry?: (options: LoadRetry) => void;
}

export function publishLoadState(state: EmbedProgress): void;
export function isTrustedSameOrigin(candidate: MessageEvent | string, expectedUrl: string): boolean;
export function watchLoadActivity(onState: (state: "loading" | "slow" | "stalled") => void): {
  reset(): void;
  progress(): void;
  stop(): void;
};
export function withDeadline<T>(signal: AbortSignal, ms: number, run: (signal: AbortSignal) => Promise<T>): Promise<T>;

export interface EmbedDemoState {
  id: string | null;
  href: string;
  title?: string;
}

export interface DemoSelectTarget {
  id: string | null;
  href: string;
  entrypoint: string;
  query: Record<string, string>;
  hash: string;
}

export interface DemoSelectPayload {
  documentId: string;
  reqId: number;
  source: "picker" | "history";
  target: DemoSelectTarget;
}

export type DemoIncomingPacket =
  | {
      v: 1;
      session: number;
      type: "demo-ready";
      payload: {
        documentId: string;
        seq: number;
        capabilities: { select: boolean; report: boolean };
        state: EmbedDemoState;
      };
    }
  | {
      v: 1;
      session: number;
      type: "demo-state";
      payload: {
        documentId: string;
        seq: number;
        state: EmbedDemoState;
      };
    }
  | {
      v: 1;
      session: number;
      type: "demo-ack";
      payload: {
        documentId: string;
        reqId: number;
        status: "accepted" | "done" | "rejected";
        reason?: string;
        state?: EmbedDemoState;
      };
    };

export interface FrameWatcher {
  dispose(): void;
  reset(nextAttempt?: number): number;
  setTheme(theme: "light" | "dark", preference?: "light" | "dark" | "system"): void;
  requestDemo(): boolean;
  selectDemo(payload: DemoSelectPayload): boolean;
  getLiveUrl(): string | null;
  getLiveTitle(): string;
}

export function watchFrame(frame: HTMLIFrameElement, src: string, options: {
  expectsUi?: boolean;
  hostManaged?: boolean;
  demoSync?: boolean;
  theme?: "light" | "dark";
  themePreference?: "light" | "dark" | "system";
  signal?: AbortSignal;
  onState: (state: EmbedStatus) => void;
  onProgress?: (state: EmbedProgress) => void;
  onLoaded?: () => void;
  onReady?: () => void;
  onNative?: () => void;
  onDemoMessage?: (packet: DemoIncomingPacket, info: { documentId: string }) => void;
  onDocumentChange?: () => void;
  onDocumentNavigate?: (info: { url: string; title: string }) => void;
}): FrameWatcher;

export function awaitMediaFirstFrame(video: HTMLVideoElement, options?: {
  autoplay?: boolean;
  signal?: AbortSignal;
  hasSurface?: () => boolean;
  onSurface?: () => void;
}): Promise<void>;

export function watchMediaBuffering(video: HTMLVideoElement, options: {
  graceMs?: number;
  signal?: AbortSignal;
  onBuffering: (buffering: boolean) => void;
}): () => void;

export function retryVideo(video: HTMLVideoElement): void;
export function followVideoFrames(video: HTMLVideoElement, onFrame: (time: number) => void, options?: {
  signal?: AbortSignal;
}): () => void;

export function load(element: HTMLIFrameElement | HTMLVideoElement, src: string, options?: {
  expectsUi?: boolean;
  language?: string;
  onReady?: () => void;
  shouldPlay?: () => boolean;
  signal?: AbortSignal;
}): () => void;

export function loadPoster(stage: HTMLElement, frame: HTMLIFrameElement, video: HTMLVideoElement, options: {
  codeUrl: string | URL;
  videoSrc: string;
  onCodeReady: () => boolean;
  onChange: () => void;
  signal?: AbortSignal;
}): {
  readonly ready: boolean;
  setMode(mode: "pair" | "code" | "original"): void;
  dispose(): void;
};
