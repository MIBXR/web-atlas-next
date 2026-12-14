import { useEffectiveTheme } from "../core/store";
import type { Entry } from "../core/types";

const leftAligned = new Set([
  "beautiful-article", "reacticle", "animejs", "react-bits",
  "heroui",
]);

export function previewPosition(entry: Entry) {
  return leftAligned.has(entry.id) ? "0% 50%" : "50% 50%";
}

export function EntryPreview({ entry, alt = "" }: { entry: Entry; alt?: string }) {
  const dark = useEffectiveTheme() === "dark";
  const src = dark && entry.$.previewDark || entry.$.preview;
  return src ? <img style={{ objectPosition: previewPosition(entry) }} src={src} alt={alt} loading="lazy" decoding="async" /> : null;
}
