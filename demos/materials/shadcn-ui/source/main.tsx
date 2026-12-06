import { useEffect, useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { samples } from "./samples";
import "./styles.css";

type SampleEntry = typeof samples[number];
type LoadedSample = { sample: SampleEntry; Sample: ComponentType };

type AtlasDemoConn = { changed: () => void; dispose: () => void };
declare global {
  interface Window {
    AtlasEmbedDemo?: {
      readonly hosted: boolean;
      connect: (options: {
        read?: () => { id: string | null; href: string };
        select?: (
          target: { id: string | null; query?: Record<string, string> },
          context: { signal: AbortSignal },
        ) => boolean | Promise<boolean>;
        syncStandaloneUrl?: boolean;
      }) => AtlasDemoConn;
    };
  }
}

function findSample(id: string | null | undefined): SampleEntry | undefined {
  if (!id) return undefined;
  return samples.find(item => item.id === id);
}

const initialSelected = new URLSearchParams(location.search).get("demo");
const initialSample = findSample(initialSelected) ?? samples[0];

let activeSample: SampleEntry = initialSample;
let loadToken = 0;
let publishLoaded: ((next: LoadedSample) => void) | null = null;
let latestLoaded: LoadedSample | null = null;

async function loadSample(sample: SampleEntry, signal?: AbortSignal): Promise<boolean> {
  const token = ++loadToken;
  const Sample = await sample.load();
  if (signal?.aborted || token !== loadToken) return false;
  activeSample = sample;
  document.title = sample.title;
  window.scrollTo({ top: 0, behavior: "instant" });
  const next: LoadedSample = { sample, Sample };
  latestLoaded = next;
  publishLoaded?.(next);
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  return !signal?.aborted && token === loadToken;
}

function App() {
  const [loaded, setLoaded] = useState<LoadedSample | null>(() => latestLoaded);

  useEffect(() => {
    publishLoaded = setLoaded;
    if (latestLoaded) setLoaded(latestLoaded);
    return () => {
      if (publishLoaded === setLoaded) publishLoaded = null;
    };
  }, []);

  if (!loaded) return <p className="atlas-loading">正在加载样例…</p>;

  const { sample, Sample } = loaded;
  const Stage = sample.block && sample.id !== "login-03" ? "div" : "main";
  return (
    <>
      {!sample.block && (
        <header className="atlas-caption">
          <h1>{sample.title}</h1>
          <a href={sample.url} target="_blank" rel="noopener">官方文档</a>
        </header>
      )}
      <Stage
        key={sample.id}
        data-sample={sample.id}
        className={sample.block ? undefined : "atlas-stage"}
        onSubmit={sample.id === "login-03" ? event => event.preventDefault() : undefined}
      >
        <Sample key={sample.id} />
      </Stage>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
void loadSample(initialSample);

window.AtlasEmbedDemo?.connect({
  read: () => ({ id: activeSample.id, href: `index.html?demo=${encodeURIComponent(activeSample.id)}` }),
  syncStandaloneUrl: false,
  select(target, { signal }) {
    const requested = target.query?.demo || target.id || "";
    const next = findSample(requested);
    if (!next) return false;
    if (next.id === activeSample.id && latestLoaded?.sample.id === next.id) return true;
    return loadSample(next, signal);
  },
});
