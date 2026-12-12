import { useRef, useState } from "react";
import { CodeBlock } from "./examples/CodeCopy";
import {
  ImageGeneration,
  type ImageGenerationCycleEvent,
  type ImageGenerationHandle,
  type ImageGenerationPreset,
} from "img-fx";

const PRESET_OPTIONS: Array<{ value: ImageGenerationPreset; label: string }> = [
  { value: "pixels-organic", label: "Organic" },
  { value: "pixels-mechanic", label: "Mechanic" },
  { value: "sweep-gradient", label: "Gradient Sweep" },
];

const IMAGE_POOL = ["assets/images/gen-1.jpg", "assets/images/gen-2.jpg", "assets/images/gen-3.jpg"];

function buildSnippet(preset: ImageGenerationPreset, strength: number): string {
  const lines = ["import { ImageGeneration } from 'img-fx';", "", "<ImageGeneration", `  preset="${preset}"`];
  if (strength !== 100) lines.push(`  strength={${(strength / 100).toFixed(2)}}`);
  lines.push(
    "  images={['assets/images/gen-1.jpg', 'assets/images/gen-2.jpg']}",
    ">",
    "  <div style={{ width: 280, height: 280, borderRadius: 20 }} />",
    "</ImageGeneration>",
  );
  return lines.join("\n");
}
function Slider({
  min,
  max,
  step,
  value,
  onChange,
  format,
  ariaLabel,
}: {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
  ariaLabel: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="pg-vslider">
      <div className="pg-vslider-fill" style={{ width: `${pct}%` }} />
      <span className="pg-vslider-label">{ariaLabel}</span>
      <span className="pg-vslider-value">{format(value)}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel}
      />
    </div>
  );
}

export default function ImagePreview() {
  const [supported] = useState(() => {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  });
  if (!supported)
    return (
      <div className="example-row-full" lang="zh-CN">
        <img className="image-fallback" src={IMAGE_POOL[0]} alt="图片显现样例的原图" />
        <p>当前浏览器无法使用 WebGL，仅显示原图。</p>
      </div>
    );
  return <ImagePlayground />;
}

function ImagePlayground() {
  const [preset, setPreset] = useState<ImageGenerationPreset>("pixels-organic");
  const [strength, setStrength] = useState(100);

  const [paused, setPaused] = useState(true);
  const [imageRevealed, setImageRevealed] = useState(false);
  const handleRef = useRef<ImageGenerationHandle | null>(null);

  const snippet = buildSnippet(preset, strength);

  const onCycle = (e: ImageGenerationCycleEvent) => {
    if (e.phase === "reveal" || e.phase === "visible") setImageRevealed(true);
    else if (e.phase === "idle") setImageRevealed(false);
  };

  const onToggleReveal = () => {
    const h = handleRef.current;
    if (!h) return;
    if (h.isImageActive()) h.triggerHide();
    else h.triggerReveal({ hold: "manual" });
  };

  const onRegenerate = () => {
    handleRef.current?.triggerRegenerate({ durationMs: 3000 });
  };

  return (
    <>
      <div className="detail-examples">
        <div className="example-row-full">
          <ImageGeneration preset="pixels-organic" theme="dark" cardBg="#1B1B1B" images={IMAGE_POOL} autoReveal>
            <div className="ex-image-card" />
          </ImageGeneration>
        </div>
        <div className="example-row-split">
          <div className="example-cell">
            <ImageGeneration preset="pixels-mechanic" theme="dark" cardBg="#1B1B1B" images={IMAGE_POOL} autoReveal>
              <div className="ex-image-card ex-image-card--sm" />
            </ImageGeneration>
          </div>
          <div className="example-cell">
            <ImageGeneration preset="sweep-gradient" theme="dark" cardBg="#1B1B1B" images={IMAGE_POOL} autoReveal>
              <div className="ex-image-card ex-image-card--sm" />
            </ImageGeneration>
          </div>
        </div>
      </div>

      <p className="detail-playground-label">Playground</p>

      <div className="pg">
        <div className="pg-stage">
          <ImageGeneration
            ref={handleRef}
            preset={preset}
            theme="dark"
            cardBg="#1B1B1B"
            strength={strength / 100}
            images={IMAGE_POOL}
            paused={paused}
            onCycle={onCycle}
          >
            <div style={{ width: 280, height: 280, borderRadius: 20 }} />
          </ImageGeneration>

          <div className="pg-toolbar">
            <button type="button" className="btn-animate" onClick={() => setPaused((p) => !p)} aria-pressed={!paused}>
              {paused ? "Play" : "Pause"}
            </button>
            <button
              type="button"
              className="btn-animate"
              onClick={onToggleReveal}
              aria-pressed={imageRevealed}
              disabled={paused}
              aria-disabled={paused}
              title={paused ? "Press Play to enable" : undefined}
            >
              {imageRevealed ? "Hide image" : "Reveal image"}
            </button>
            <button
              type="button"
              className="btn-animate"
              onClick={onRegenerate}
              disabled={paused || !imageRevealed}
              aria-disabled={paused || !imageRevealed}
              title={paused ? "Press Play to enable" : !imageRevealed ? "Reveal an image first" : undefined}
            >
              Regenerate
            </button>
          </div>
        </div>

        <div className="pg-controls">
          <div className="pg-field" role="radiogroup" aria-label="Shader preset">
            <span className="pg-label">Type</span>
            <div className="pg-tabs">
              {PRESET_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  className="pg-tab"
                  role="radio"
                  aria-checked={preset === value}
                  data-active={preset === value}
                  onClick={() => setPreset(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="pg-field">
            <Slider
              min={0}
              max={100}
              step={1}
              value={strength}
              onChange={setStrength}
              format={(v) => `${v}%`}
              ariaLabel="Strength"
            />
          </div>
        </div>
      </div>

      <CodeBlock code={snippet} label="Copy playground snippet" className="pg-snippet" />
    </>
  );
}
