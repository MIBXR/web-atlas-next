import { useCallback, useLayoutEffect, useRef, type CSSProperties } from "react";
import { GooLayer, VoiceStartIcon, useGooMerge } from "./beam-mocks";

export function BlurWords({ words, stagger, className }: { words: string[]; stagger: boolean; className: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  const lastRects = useRef<Map<number, DOMRect>>(new Map());
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spans = Array.from(p.children) as HTMLElement[];
    const next = new Map<number, DOMRect>();
    spans.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      next.set(i, rect);
      const prev = lastRects.current.get(i);
      if (!prev || reduce) return;

      const k = el.offsetWidth ? rect.width / el.offsetWidth : 1;
      const dx = (prev.left - rect.left) / k;
      const dy = (prev.top - rect.top) / k;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.style.transition = "none";
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      void el.offsetWidth;
      el.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "";
    });
    lastRects.current = next;
  }, [words]);
  return (
    <p ref={ref} className={className}>
      {words
        .map((word, i) => (
          <span key={i} className="mock-word" style={stagger ? ({ "--i": i } as CSSProperties) : undefined}>
            {word}
          </span>
        ))
        .flatMap((el, i) => (i < words.length - 1 ? [el, " "] : [el]))}
    </p>
  );
}

export const DEMO_TRANSCRIPT = "Set a timer for ten minutes and remind me to water the plants".split(" ");

export function PhoneScreen({
  promptKey,
  transcript,
  closed = false,
  onClose,
  closeRef,
}: {
  promptKey: number;
  transcript: string[];

  closed?: boolean;
  onClose?: () => void;
  closeRef?: (el: HTMLButtonElement | null) => void;
}) {
  const speaking = transcript.length > 0;
  const goo = useGooMerge(closed);
  const setClose = useCallback(
    (el: HTMLButtonElement | null) => {
      (goo.close as React.MutableRefObject<HTMLButtonElement | null>).current = el;
      closeRef?.(el);
    },
    [closeRef],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mock-phone" role="img" aria-label="Phone voice screen UI example with voice beam effect">
      <div className="mock-phone-text" data-hidden={speaking ? "" : undefined}>
        <BlurWords key={promptKey} className="mock-phone-prompt" words={["How", "can", "I", "help", "you?"]} stagger />
      </div>
      <div className="mock-phone-text" data-hidden={speaking ? undefined : ""}>
        <BlurWords className="mock-phone-prompt mock-phone-prompt--live" words={transcript} stagger={false} />
      </div>
      <div className="mock-phone-row">
        <div className="mock-phone-agent">
          Agent (auto)
          <span className="mock-phone-chevron" />
        </div>
        <div className="mock-phone-actions mock-goo-host" ref={goo.host} data-closed={closed ? "" : undefined}>
          <GooLayer id={goo.filterId} blobsRef={goo.blobs} filterRef={goo.filter} frostRef={goo.frost} />
          <div className="mock-phone-btn" data-goo-part="mic" ref={goo.mic as React.RefObject<HTMLDivElement>}>
            <img src="assets/icons/voice-mic-20.svg" alt="" width={20} height={20} draggable={false} />
          </div>
          <button
            type="button"
            className="mock-phone-btn"
            data-goo-part="close"
            aria-label={closed ? "Start voice" : "Close"}
            onClick={onClose}
            ref={setClose}
          >
            <span className="mock-swap-icon" data-icon="x">
              <span className="mock-phone-close" />
            </span>
            <span className="mock-swap-icon" data-icon="start">
              <VoiceStartIcon size={20} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function demoLevel(t: number): number {
  const phrase = t % 9;
  if (phrase > 6.6) return 0;
  const syllable = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 3.1);
  const word = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.55 + 1);
  const rough = 0.86 + 0.14 * Math.sin(t * 23.7);
  const v = Math.pow(syllable, 1.6) * (0.5 + 0.5 * word) * rough;
  return Math.min(1, v * 1.05);
}

export const demoGetter = () => demoLevel(performance.now() / 1000);

export const MIC_STATUS: Record<string, string> = {
  idle: "",
  requesting: "Waiting for permission…",
  live: "Listening.",
  denied: "Microphone blocked — allow it in the browser's site settings.",
  unsupported: "This browser can't capture audio.",
  error: "Couldn't open the microphone.",
};
