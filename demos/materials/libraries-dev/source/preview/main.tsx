import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import Beam from "./beam";
import Orbs from "./orbs";
import Gooey from "./gooey";
import Voice from "./voice";
import Ring from "./voice-ring";
import Waves from "./distortion-waves";
import Bots from "./avatars";
import Metal from "./metal";
import Image from "./image";

const libraries = [
  { id: "beam", name: "Border beam", icon: "beam.png", Preview: Beam },
  { id: "orbs", name: "Thinking orbs", icon: "orbs.svg", Preview: Orbs },
  { id: "gooey", name: "Gooey", icon: "gooey.svg", Preview: Gooey },
  { id: "voice", name: "Voice", icon: "voice.png", Preview: Voice },
  { id: "voice-ring", name: "Voice ring", icon: "voice-ring.svg", Preview: Ring },
  { id: "waves", name: "Distortion waves", icon: "distortion-waves.svg", Preview: Waves },
  { id: "bots", name: "Bot avatars", icon: "avatars.svg", Preview: Bots },
  { id: "metal", name: "Metal", icon: "metal.png", Preview: Metal },
  { id: "image", name: "Image", icon: "image.png", Preview: Image },
];

const bridge = window.AtlasEmbedDemo;
const fromURL = () => new URLSearchParams(location.search).get("demo");
const root = createRoot(document.getElementById("app")!);
let current = libraries.find((lib) => lib.id === fromURL()) ?? libraries[0];

function Library({ active }: { active: typeof current }) {
  const { id, name, Preview } = active;
  return (
    <div className="docs">
      <nav className="docs-sidebar" aria-label="Libraries">
        <div className="docs-group">
          <span className="docs-group-label">Libraries</span>
          <div className="docs-list">
            {libraries.map((lib) => (
              <a
                key={lib.id}
                href={bridge.buildUrl(lib.id)}
                className={lib === active ? "docs-link is-active" : "docs-link"}
                aria-current={lib === active ? "page" : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  select(lib.id);
                  connection.report(lib.id);
                }}
              >
                <span className="docs-link-ico">
                  <img className="docs-link-icon" src={`assets/icons/figma-${lib.icon}`} alt="" />
                </span>
                {lib.name}
              </a>
            ))}
          </div>
        </div>
      </nav>
      <section className="detail-body" data-library={id} aria-label={name}>
        <header className="preview-heading">
          <h1>{name}</h1>
          {id !== "waves" && (
            <button
              type="button"
              lang="zh-CN"
              onClick={() => {
                document.querySelector(".detail-playground-label")?.scrollIntoView({ block: "start" });
              }}
            >
              调节参数
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M8 2v11m-5-5 5 5 5-5" />
              </svg>
            </button>
          )}
        </header>
        <div className="detail-panel" id="playground">
          <div id="playground-root">
            <Preview />
          </div>
        </div>
      </section>
    </div>
  );
}

function select(id: string) {
  const lib = libraries.find((item) => item.id === id);
  if (!lib) return false;
  current = lib;
  flushSync(() => root.render(<Library active={lib} />));
  document.title = `${lib.name} · Libraries.dev`;
  const nav = document.querySelector<HTMLElement>(".docs-sidebar")!;
  const active = nav.querySelector<HTMLElement>(".is-active")!;
  if (nav.scrollWidth > nav.clientWidth) {
    const offset = active.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    nav.scrollLeft += offset + (active.offsetWidth - nav.clientWidth) / 2;
  } else {
    nav.scrollTop += active.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientHeight / 2;
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  return true;
}

select(current.id);
const sidebar = document.querySelector<HTMLElement>(".docs-sidebar")!;
function updateEdges() {
  const left = sidebar.scrollLeft;
  const right = sidebar.scrollWidth - sidebar.clientWidth - left;
  sidebar.style.setProperty("--fade-start", Math.min(24, left) + "px");
  sidebar.style.setProperty("--fade-end", Math.min(24, right) + "px");
}
sidebar.addEventListener("scroll", updateEdges);
new ResizeObserver(updateEdges).observe(sidebar);

const connection = bridge.connect({
  read: () => current.id,
  select: (target) => select(target.query?.demo ?? target.id),
});
if (!bridge.hosted) {
  window.addEventListener("popstate", () => select(fromURL() ?? libraries[0].id));
}
