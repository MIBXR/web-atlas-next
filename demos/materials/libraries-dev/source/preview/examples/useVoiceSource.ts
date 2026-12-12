import { useEffect, useRef, useState } from "react";
import type { UseMicrophoneResult } from "voice-glow";

type Source = "demo" | "mic";

export function useVoiceSource(mic: UseMicrophoneResult) {
  const [source, setSource] = useState<Source>("demo");
  const [paused, setPaused] = useState(true);
  const listening = useRef(false);

  useEffect(
    () => () => {
      listening.current = false;
    },
    [],
  );

  function play(next: Source, pause: boolean) {
    setSource(next);
    setPaused(pause);
    listening.current = next === "mic" && !pause;
    if (!listening.current) {
      if (mic.stream) mic.stop();
    } else if (mic.state !== "live" && mic.state !== "requesting") {
      // 授权对话框可能在切换样例或暂停之后才返回。
      void mic.start().then((stream) => {
        if (!listening.current && stream) mic.stop();
      });
    }
  }

  return {
    source,
    paused,
    chooseSource: (next: Source) => play(next, next === "mic" ? false : paused),
    togglePlayback: () => play(source, !paused),
  };
}
