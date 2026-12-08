import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function walkMd(sourceRoot, relative, files) {
  const absolute = path.join(sourceRoot, relative);
  if (!fs.existsSync(absolute)) return;
  for (const item of fs.readdirSync(absolute, {withFileTypes:true})) {
    if (item.name === 'node_modules' || item.name === '.git') continue;
    const child = relative + '/' + item.name;
    if (item.isDirectory() || item.isSymbolicLink() && fs.statSync(path.join(sourceRoot, child)).isDirectory()) walkMd(sourceRoot, child, files);
    else if (item.name.toLowerCase().endsWith('.md')) files.add(child);
  }
}

export function docTitle(text, file) {
  let body = text.replace(/^[﻿​-‍⁠]+/, '').replace(/\r\n?/g, '\n');
  const front = {};
  const fm = /^---\n([\s\S]*?)\n---\n?/.exec(body);
  if (fm) {
    body = body.slice(fm[0].length);
    for (const line of fm[1].split('\n')) {
      const match = /^(title|name):\s*(.+)$/.exec(line);
      if (match) front[match[1]] = match[2].replace(/^["']|["']$/g, '').trim();
    }
  }
  body = body.replace(/<!--[\s\S]*?-->|```[\s\S]*?```/g, '');
  return /^#\s+(.+)$/m.exec(body)?.[1].trim() || front.title || front.name || path.basename(file).replace(/\.md$/i, '');
}

function groupOf(relative, labels) {
  const rules = labels.groups.path;
  if (rules[relative]) return rules[relative];
  let best = '';
  for (const key of Object.keys(rules)) if (key.endsWith('/') && relative.startsWith(key) && key.length > best.length) best = key;
  return best ? rules[best] : '其他';
}

export function documentCatalog(sourceRoot = root, labels = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'entries/labels.json'), 'utf8')), outputs = new Map()) {
  const files = new Set();
  walkMd(sourceRoot, 'docs', files);
  for (const file of outputs.keys()) if (file.startsWith('docs/') && file.endsWith('.md')) files.add(file);
  files.delete('docs/review.md');
  const docs = [...files].map(file => ({
    path: file, title: docTitle(outputs.get(file) ?? fs.readFileSync(path.join(sourceRoot, file), 'utf8'), file), group: groupOf(file, labels),
  }));
  const groups = [...new Set(Object.values(labels.groups.path))];
  const pinned = {
    '项目指南': ['docs/guide.md', 'docs/agent.md', 'docs/architecture.md'],
    '方法与研究': ['docs/overview.md', 'docs/foundations.md', 'docs/country-comparison.md', 'docs/pattern-experiences.md'],
  };
  const rank = doc => {
    const paths = pinned[doc.group];
    if (!paths) return doc.path.endsWith('/README.md') ? 0 : 1;
    const index = paths.indexOf(doc.path);
    return index < 0 ? paths.length : index;
  };
  return docs.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group)
    || rank(a) - rank(b) || a.title.localeCompare(b.title, 'zh-Hans-CN') || a.path.localeCompare(b.path));
}

export function buildDocuments() {
  const documents = documentCatalog();
  fs.writeFileSync(path.join(root, 'data/docs.json'), JSON.stringify(documents, null, 2) + '\n');
  return documents;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(`Built the document index (${buildDocuments().length} files).`);
