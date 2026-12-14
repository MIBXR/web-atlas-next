import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildAgent} from './build-agent.mjs';
import {assertRepositoryLineEndings} from './check-line-endings.mjs';
import {docTitle, documentCatalog} from './build-documents.mjs';
import {serializeAssetSources} from './build-asset-sources.mjs';

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteUrl = 'https://web-atlas-library.mibxranime.chatgpt.site/#';
const categoryIntros = {
  '产品': '从产品卖点到可观察的工作结果，版式与交互各自承担说明任务。',
  '游戏/IP': '角色、世界、音乐与切换节奏共同塑造品牌体验。',
  '艺术/文化': '作品、海报、摄影与活动信息决定画面的主次关系；宫殿建筑、石窟壁画与江南空间也以具体的文化内容形成辨识度。',
  '经典风格': '理解构成规则和约束，再将其迁移到新的内容。',
  '示范作品': '公开技能仓库中的完整示范页保留原文与设计，只将外链资源本地化；研究页面机制，有明确基线时进行比较，页面设定作为示范内容。',
};

export function computeStaticBuildOutputs(root = defaultRoot) {
  const outputs = new Map();
  const loadEntries = kind => {
    const directory = path.join(root, 'entries', kind);
    return fs.readdirSync(directory).filter(name => name.endsWith('.json'))
      .map(name => JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8'))).sort((a, b) => a.order - b.order);
  };
  const entries = {cases: loadEntries('cases'), patterns: loadEntries('patterns'), materials: loadEntries('materials')};
  const anime = entries.materials.find(entry => entry.id === 'animejs');
  if (anime) {
    const {url, commit} = anime.upstream;
    const demos = anime.demos.map(({id, title, group, entrypoint}) => ({id, title, group, entrypoint}));
    const directory = {upstream: {url, commit}, demos};
    outputs.set('demos/materials/animejs/demo/directory.js', `export default ${JSON.stringify(directory, null, 2)};\n`);
  }
  const labelsRaw = fs.readFileSync(path.join(root, 'entries/labels.json'), 'utf8');
  const labels = JSON.parse(labelsRaw);
  function replaceBlock(file, start, end, content) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const from = source.indexOf(start);
    const to = source.indexOf(end, from + start.length);
    if (from < 0 || to < 0) throw new Error(`${file}: ${start} / ${end}`);
    outputs.set(file, source.slice(0, from + start.length) + '\n' + content + '\n' + source.slice(to));
  }
  replaceBlock('README.md', '<!-- atlas-counts:start -->', '<!-- atlas-counts:end -->',
    `**${entries.cases.length} 个案例**　·　**${entries.patterns.length} 个巧思**　·　**${entries.materials.length} 个素材**`);

  for (const entry of entries.cases) {
    if (!entry.prompt) continue;
    const research = entry.research ? `参考观察与具体边界见 [调研](../../${entry.research})。` : '';
    const prompt = `# ${entry.title} · 复用 Prompt\n\n由 [结构化案例](../../entries/cases/${entry.id}.json) 自动生成。${research}\n\n## 正向 Prompt\n\n${entry.prompt}\n\n## 负向约束\n\n${entry.negativePrompt}\n\n## 制作约束\n\n${entry.constraints.map(item => '- ' + item).join('\n')}\n\n## 检查方法\n\n${entry.exercise}\n\n[查看 Demo](../../${entry.demo}) · [返回案例库](${siteUrl}/cases/${entry.id})\n`;
    outputs.set(`prompts/cases/${entry.id}.md`, prompt.replace(/https:\/\/www\.metmuseum\.org\/en(?=[\u3400-\u9fff])/g, '[$&]($&)'));
  }
  for (const kind of ['patterns', 'materials']) {
    for (const entry of entries[kind]) {
      if (!entry.prompt) continue;
      const constraints = entry.constraints?.length ? `\n\n## 制作约束\n\n${entry.constraints.map(item => '- ' + item).join('\n')}` : '';
      const prompt = `# ${entry.title} · 复用 Prompt\n\n[结构化条目](../../entries/${kind}/${entry.id}.json)\n\n${entry.prompt}${constraints}\n`;
      outputs.set(`prompts/${kind}/${entry.id}.md`, prompt);
    }
  }

  const clean = value => String(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const rows = entries.cases.map(entry => {
    const sourceLink = `[原始案例](${entry.referenceUrl || entry.sources[0]?.url})`;
    const detail = `${siteUrl}/cases/${entry.id}`;
    const research = entry.research ? `[研究](${path.posix.relative('docs/cases', entry.research)})` : `[条目详情](${detail})`;
    const label = entry.category === '示范作品' ? '示范页面复现' : entry.studyScope === 'visual-adaptation' ? '官方影像网页转译' : entry.implementation === 'reference-study' ? '原站局部复现' : '经典构成练习';
    return `| ${entry.order} | [${clean(entry.title)}](${detail}) | ${clean(entry.category)} | ${clean(entry.country || '未确认')} | ${label} | ${entry.capturedAt || '—'} | ${sourceLink} · ${research} · [Prompt数据](../../entries/cases/${entry.id}.json) · [Demo](../../${entry.demo}) |`;
  });
  outputs.set('docs/cases/README.md', `# 案例索引\n\n由 entries/cases/ 自动生成，共 ${entries.cases.length} 项。真实网站案例按原始网址与采集日期固定归档。国家/地区按具体机构与创作来源收录。详细比较见 [国别案例比较](../country-comparison.md)。\n\n| 顺序 | 案例 | 分类 | 国家/地区 | 类型 | 采集日期 | 可查询资料 |\n| --- | --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`);

  for (const [kind, kindEntries] of Object.entries(entries)) {
    const covers = fs.readdirSync(path.join(root, 'previews', kind));
    for (const entry of kindEntries) {
      const cover = theme => covers.find(name => name.startsWith(`${entry.id}-${theme}.`) && /\.(?:png|jpe?g|webp|avif)$/i.test(name));
      const light = cover('light');
      const dark = cover('dark');
      const demo = `demos/${kind}/${entry.id}/`;
      const research = `docs/${kind}/${entry.id}.md`;
      const prompt = `prompts/${kind}/${entry.id}.md`;
      entry.$ = {
        preview: light ? `previews/${kind}/${light}` : entry.preview,
        previewDark: dark && `previews/${kind}/${dark}`,
        research: entry.research || (kind !== 'cases' && fs.existsSync(path.join(root, research)) ? research : undefined),
        fidelity: entry.fidelity,
        licenses: fs.existsSync(path.join(root, demo, 'LICENSES.md')) ? demo + 'LICENSES.md' : undefined,
        prompt: outputs.has(prompt) ? prompt : undefined,
        agent: `agent/${kind}/${entry.id}.json`,
      };
      if (entry.snapshotPath && entry.snapshotEntry) entry.$.snapshot = entry.snapshotPath + entry.snapshotEntry;
    }
    outputs.set(`data/${kind}.json`, JSON.stringify(kindEntries, null, 2) + '\n');
  }
  const materialRows = entries.materials.map(entry => {
    const research = entry.$.research;
    let link = `[条目详情](${siteUrl}/materials/${entry.id})`;
    if (research) {
      const title = docTitle(fs.readFileSync(path.join(root, research), 'utf8'), research);
      const prefix = entry.title.split(' · ')[0] + ' · ';
      const topic = title.startsWith(prefix) ? title.slice(prefix.length) : title;
      link = `[${clean(topic)}](${path.posix.relative('docs/materials', research)})`;
    }
    return `| ${clean(entry.title)} | ${labels.materials.type[entry.type]} | ${link} |`;
  });
  outputs.set('docs/materials/README.md', `# 素材使用索引\n\n[浏览素材库](${siteUrl}/materials) · [Agent 取材](../agent.md#内容素材取材) · [维护规范](../../CONTRIBUTING.md#三类组织规范)\n\n| 素材 | 类型 | 中文使用说明 |\n| --- | --- | --- |\n${materialRows.join('\n')}\n`);

  const html = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const previews = fs.readdirSync(path.join(root, 'previews/cases'));
  const gallery = [];
  for (const [category, name] of Object.entries(labels.cases.category)) {
    const cells = entries.cases.filter(entry => entry.category === category).map(entry => {
      const mobile = previews.find(file => file.startsWith(`${entry.id}-mobile.`));
      const links = [
        [entry.$.prompt && `../${entry.$.prompt}`, 'Prompt'],
        [entry.research && path.posix.relative('docs', entry.research), '研究'],
        [`../${entry.demo}`, '代码'],
        [mobile && `../previews/cases/${mobile}`, '手机预览'],
      ].filter(([url]) => url).map(([url, label]) => `<a href="${html(url)}">${label}</a>`).join(' · ');
      const title = html(entry.title);
      const subtitle = html(entry.subtitle || entry.summary.split(/(?<=。)/)[0]);
      return `<td width="33%" valign="top"><a href="${siteUrl}/cases/${entry.id}"><img src="../${html(entry.preview)}" alt="${title} 实际代码预览" width="100%"></a><br><strong>${title}</strong><br><sub>${subtitle}</sub><br><br>${links}</td>`;
    });
    if (!cells.length) continue;
    const table = [];
    for (let i = 0; i < cells.length; i += 3) {
      const row = cells.slice(i, i + 3);
      while (row.length < 3) row.push('<td></td>');
      table.push(`<tr>\n${row.join('\n')}\n</tr>`);
    }
    gallery.push(`### ${name} · ${cells.length}\n\n${categoryIntros[category]}\n\n<table>\n${table.join('\n')}\n</table>`);
  }
  replaceBlock('docs/overview.md', '<!-- CASES-GALLERY:START -->', '<!-- CASES-GALLERY:END -->', '\n' + gallery.join('\n\n') + '\n');

  const docs = documentCatalog(root, labels, outputs);
  outputs.set('data/docs.json', JSON.stringify(docs, null, 2) + '\n');
  outputs.set('data/labels.json', labelsRaw);
  return { outputs, docs };
}

export function runBuild(root = defaultRoot) {
  assertRepositoryLineEndings(root);
  const { outputs, docs } = computeStaticBuildOutputs(root);
  fs.rmSync(path.join(root, 'prompts'), {recursive: true, force: true});
  for (const [relative, content] of outputs) {
    if (relative.startsWith('data/')) continue;
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, content, 'utf8');
  }
  fs.mkdirSync(path.join(root, 'data'), {recursive: true});
  const sourcesPath = path.join(root, 'data/asset-sources.js');
  if (!fs.existsSync(sourcesPath)) fs.writeFileSync(sourcesPath, serializeAssetSources({assets: {}}), 'utf8');
  const {catalog} = buildAgent({root, write: true});
  for (const [relative, content] of outputs) {
    if (!relative.startsWith('data/')) continue;
    fs.writeFileSync(path.join(root, relative), content, 'utf8');
  }
  console.log(`Built ${catalog.entryCount} cases, ${catalog.patterns.patternCount} patterns, ${catalog.materials.materialCount} materials and ${docs.length} documents with Agent bundles.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runBuild(defaultRoot);
}
