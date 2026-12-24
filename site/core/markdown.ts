// Markdown 渲染：相对链接与图片以当前文档路径为基准。
import { marked } from "marked";
import { href, safeDecode } from "./router";
import { KIND_NAME, type Entry, type Kind } from "./types";

export interface TocItem { id: string; text: string; level: number }

const BASE = "https://content.local/";
const REPOSITORY = "MIBXR/web-atlas-next";
const SOURCE_PATH = /^demos\/(?:cases|patterns|materials)\/[^/]+\/source(?:\/|$)/;
const PUBLISHED_ARCHIVE_PATHS = [
  /^agent\/(?:cases|patterns|materials)(?:\/|$)/,
  /^agent\/(?!catalog\.json$).+\.json$/,
  /^demos\/(?:cases|patterns|materials)\/[^/]+\/assets-manifest\.json$/,
  /^demos\/(?:cases|patterns|materials)\/[^/]+\/vendor\/.+\/dependencies\.md$/,
  /^demos\/materials\/dots-engine\/vendor\/dots-engine@2026-12-01\/(?:src(?:\/|$)|registry\.json$)/,
  /^demos\/materials\/kamon-crests\/vendor\/@johnmorrisdotca\/kamon-crests@1\.17\.0\/docs(?:\/|$)/,
  /^demos\/materials\/taste-skill\/assets\/(?:photos\/photos\.json|icons\/index\.json|starter\.html|.+\.mjs)$/,
];
const REPO_SOURCE_PATH = /^(?:site\/(?:app|core|ui|lib|tools|registry|vite)|scripts)(?:\/|$)|^entries\/labels\.json$/;
const TASTE_SKILL_ROOT = "demos/materials/taste-skill";
const TASTE_SKILL_PREFIX = TASTE_SKILL_ROOT + "/";
let pureSnapshotPrefixes: string[] = [];
let snapshotGalleries: { prefix: string; images: Map<string, string> }[] = [];

function galleryImages(material: Entry) {
  const images = new Map<string, string>();
  for (const { sourceUrl, path } of material.gallery) {
    if (!sourceUrl) continue;
    images.set(sourceUrl, path);
    const raw = /^https:\/\/raw\.githubusercontent\.com\/([^/]+\/[^/]+)\/([0-9a-f]{40})\/(.+)$/.exec(sourceUrl);
    if (!raw) continue;
    const [, repo, commit, file] = raw;
    if (!material.demo && repo === material.upstream?.repository && commit === material.upstream.commit) {
      images.set(BASE + material.snapshotPath + file, path);
      continue;
    }
    // 外部图库须在条目来源中明确列出固定提交的目录。
    const tree = `https://github.com/${repo}/tree/${commit}/`;
    if (material.sources?.some(({ url }: { url: string }) => url.startsWith(tree) && (tree + file).startsWith(url + "/"))) {
      images.set(`https://raw.githubusercontent.com/${repo}/main/${file}`, path);
      images.set(`https://cdn.jsdelivr.net/gh/${repo}@main/${file}`, path);
    }
  }
  return images;
}

export function configurePublishedArchives(materials: readonly Entry[]) {
  pureSnapshotPrefixes = materials
    .filter(material => typeof material.snapshotPath === "string" && material.snapshotPath && !material.demo)
    .map(material => material.snapshotPath as string);
  snapshotGalleries = materials.filter(m => m.snapshotPath && m.gallery?.length)
    .map(material => ({ prefix: material.snapshotPath, images: galleryImages(material) }));
}

function isPublishedArchivePath(path: string) {
  if (SOURCE_PATH.test(path)) return true;
  if (pureSnapshotPrefixes.some(prefix => path === prefix.slice(0, -1) || path.startsWith(prefix))) return true;
  if (PUBLISHED_ARCHIVE_PATHS.some(pattern => pattern.test(path))) return true;
  if (path === TASTE_SKILL_ROOT) return true;
  if (path.startsWith(TASTE_SKILL_PREFIX)) {
    if (path === TASTE_SKILL_PREFIX + "assets" || path.startsWith(TASTE_SKILL_PREFIX + "assets/")) return false;
    if (path === TASTE_SKILL_PREFIX + "library/type.json" || path === TASTE_SKILL_PREFIX + "LICENSES.md") return false;
    return true;
  }
  return false;
}

function isDirectoryPath(path: string) {
  if (path.endsWith("/") || path.endsWith("/source")) return true;
  if (/^agent\/(?:cases|patterns|materials)$/.test(path)) return true;
  if (path === "demos/materials/dots-engine/vendor/dots-engine@2026-12-01/src") return true;
  if (path === "demos/materials/kamon-crests/vendor/@johnmorrisdotca/kamon-crests@1.17.0/docs") return true;
  if (pureSnapshotPrefixes.some(prefix => path === prefix.slice(0, -1))) return true;
  if (path === TASTE_SKILL_ROOT || path === TASTE_SKILL_PREFIX + "library") return true;
  if (REPO_SOURCE_PATH.test(path)) {
    const base = path.split("/").pop() ?? "";
    return !base.includes(".");
  }
  return false;
}

function encodeRepositoryPath(path: string) {
  return (path.endsWith("/") ? path.slice(0, -1) : path).split("/").map(encodeURIComponent).join("/");
}

function pinnedRepository() {
  const { AtlasAssetMode, AtlasAssetSources } = globalThis as typeof globalThis & {
    AtlasAssetMode?: string;
    AtlasAssetSources?: { commit?: string; baseUrl?: string };
  };
  const { commit, baseUrl } = AtlasAssetSources ?? {};
  if (AtlasAssetMode !== "github" || typeof commit !== "string" || !/^[a-f\d]{40}$/i.test(commit) ||
      typeof baseUrl !== "string" || !baseUrl.startsWith(`https://raw.githubusercontent.com/${REPOSITORY}/${commit}/`)) return;
  return { commit, baseUrl };
}

export function publishedSourceRawUrl(path: string) {
  const isArchive = isPublishedArchivePath(path);
  const isRepoSource = REPO_SOURCE_PATH.test(path);
  if (!isArchive && !isRepoSource) return;
  const pinned = pinnedRepository();
  if (pinned) return pinned.baseUrl + encodeRepositoryPath(path);
  if (isRepoSource) return `https://raw.githubusercontent.com/${REPOSITORY}/main/${encodeRepositoryPath(path)}`;
}

export function publishedRawOrLocal(path: string) {
  return publishedSourceRawUrl(path) ?? path;
}

export function publishedSourceRepositoryUrl(path: string, hash = "") {
  const isArchive = isPublishedArchivePath(path);
  const isRepoSource = REPO_SOURCE_PATH.test(path);
  if (!isArchive && !isRepoSource) return;
  const pinned = pinnedRepository();
  const ref = pinned?.commit ?? (isRepoSource ? "main" : undefined);
  if (!ref) return;
  const view = isDirectoryPath(path) ? "tree" : "blob";
  return `https://github.com/${REPOSITORY}/${view}/${ref}/${encodeRepositoryPath(path)}${hash}`;
}

export function slugify(text: string): string {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s+/g, "-");
}

export function isSafeDocumentPath(path: string) {
  if (!/^(?:README|CONTRIBUTING|AGENTS|(?:docs|prompts|demos|entries)\/.+)\.[mM][dD]$/.test(path)) return false;
  try {
    for (let depth = 0; /%[\da-f]{2}/i.test(path); depth++) {
      if (depth === 8) return false;
      path = decodeURIComponent(path);
    }
  } catch { return false; }
  return !/[\\?#\u0000-\u001f\u007f-\u009f]/.test(path) && !path.split("/").includes("..");
}

export function repositoryDocumentUrl(path: string, anchor?: string | null) {
  if (!/^(README|CONTRIBUTING|AGENTS)\.md$/.test(path)) return;
  return `https://github.com/${REPOSITORY}/blob/${pinnedRepository()?.commit ?? "main"}/${path}${anchor ? "#" + encodeURIComponent(anchor) : ""}`;
}

function safeUrl(value: string, base = BASE) {
  const url = URL.parse(value, base);
  if (url && ["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) return url;
}

/** 把内容根相对路径转换成工作台里的目标：文档、条目或直接打开的文件。 */
export function resolveLocal(target: string, fromDoc: string, resource: "link" | "image" = "link"): { kind: "doc" | "entry" | "route" | "file" | "external"; url: string } | undefined {
  const u = safeUrl(target, BASE + fromDoc);
  if (!u) return;
  if (resource === "image") {
    const path = snapshotGalleries.find(g => fromDoc.startsWith(g.prefix))?.images.get(u.href);
    if (path) return { kind: "file", url: "./" + path };
  }
  if (resource === "link" && u.origin === "https://web-atlas-library.mibxranime.chatgpt.site" && u.hash.startsWith("#/")) return { kind: "route", url: u.hash };
  if (u.origin + "/" !== BASE) return { kind: "external", url: u.href };
  let p = safeDecode(u.pathname.slice(1));
  const hash = safeDecode(u.hash.slice(1));
  const repositoryUrl = repositoryDocumentUrl(p, hash);
  if (repositoryUrl) return { kind: "external", url: repositoryUrl };
  if (resource === "image") {
    const rawUrl = publishedSourceRawUrl(p);
    if (rawUrl) return { kind: "external", url: rawUrl + u.search + u.hash };
  }
  if (p === "docs.html" && u.searchParams.get("file")) return { kind: "doc", url: href("/docs", { path: u.searchParams.get("file")!, h: hash }) };
  if (/\.md$/i.test(p)) return { kind: "doc", url: href("/docs", { path: p, h: hash }) };
  const sourceUrl = publishedSourceRepositoryUrl(p, u.hash);
  if (sourceUrl) return { kind: "external", url: sourceUrl };
  const entry = /^entries\/(cases|patterns|materials)\/([^/]+)\.json$/.exec(p);
  if (entry) return { kind: "entry", url: href(`/${entry[1]}/${entry[2]}`) };
  if (/^demos\/(cases|materials|patterns)\/[^/]+\/$/.test(p)) p += "index.html";
  return { kind: "file", url: "./" + p.split("/").map(encodeURIComponent).join("/") + u.search + u.hash };
}

export function renderMarkdown(md: string, docPath: string): { html: string; toc: TocItem[]; title?: string } {
  const text = md.replace(/^[﻿​-‍⁠]+/, "");
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  const body = frontmatter ? text.slice(frontmatter[0].length) : text;
  const raw = marked.parse(body, { async: false, gfm: true }) as string;
  // 在惰性模板里解析并替换图片地址，挂载到页面时才加载资源。
  const template = document.createElement("template");
  template.innerHTML = raw;
  const root = template.content;
  root.querySelectorAll("script, iframe, object, embed, form, input, textarea, button, select, style, link, meta, base, template, noscript, svg foreignObject, svg animate, svg set, svg animateTransform, svg animateMotion").forEach(el => el.remove());
  for (const el of root.querySelectorAll("*")) {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || name === "srcdoc" || name === "formaction" ||
          (["href", "src", "xlink:href"].includes(name) && !safeUrl(attr.value))) el.removeAttributeNode(attr);
    }
  }
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  root.querySelectorAll("h1,h2,h3,h4").forEach(h => {
    const base = slugify(h.textContent || "") || "section";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = n ? `${base}-${n}` : base;
    h.id = id;
    const level = Number(h.tagName[1]);
    if (level >= 2 && level <= 3) toc.push({ id, text: h.textContent || "", level });
  });
  root.querySelectorAll("a[href]").forEach(a => {
    const raw = a.getAttribute("href")!;
    if (raw.startsWith("#")) { a.setAttribute("href", href("/docs", { path: docPath, h: safeDecode(raw.slice(1)) })); return; }
    const t = resolveLocal(raw, docPath);
    if (!t) { a.removeAttribute("href"); return; }
    a.setAttribute("href", t.url);
    if (t.kind === "external" || t.kind === "file") { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
    else a.removeAttribute("target");
  });
  root.querySelectorAll("img[src]").forEach(img => {
    const t = resolveLocal(img.getAttribute("src")!, docPath, "image");
    if (!t) { img.removeAttribute("src"); return; }
    img.setAttribute("src", t.kind === "external" ? t.url : t.url.replace(/#.*$/, ""));
    img.setAttribute("loading", "lazy");
  });
  root.querySelectorAll("table").forEach(t => {
    const wrap = root.ownerDocument.createElement("div");
    wrap.className = "md-table";
    t.replaceWith(wrap);
    wrap.appendChild(t);
  });
  const meta = frontmatter?.[1] ?? "";
  const title = root.querySelector("h1")?.textContent?.trim()
    || (/^title:\s*(.+)$/m.exec(meta) ?? /^name:\s*(.+)$/m.exec(meta))?.[1]?.trim().replace(/^["']|["']$/g, "");
  return { html: template.innerHTML, toc, title };
}

export function kindLabel(kind: Kind) { return KIND_NAME[kind]; }
