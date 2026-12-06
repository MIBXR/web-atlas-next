import { CATALOG, RELEASES, type Block, type DocPage } from './upstream/src/docs/content'
import { DEMOS } from './upstream/src/docs/demos'
import { installCommand, type Locale } from './upstream/src/site/i18n'
import { UI } from './upstream/src/site/ui'

function renderBlock(block: Block, locale: Locale): string {
  switch (block.type) {
    case 'p':
      return block.text[locale]
    case 'h':
      return `## ${block.text[locale]}`
    case 'list':
      return block.items.map((item) => `- ${item[locale]}`).join('\n')
    case 'note':
      return `> ${block.text[locale]}`
    case 'code':
      return `${block.title ? `**${block.title}**\n\n` : ''}\`\`\`tsx\n${block.code}\n\`\`\``
    case 'demo': {
      const source = DEMOS[block.id]?.source ?? ''
      return `${block.title ? `### ${block.title[locale]}\n\n` : ''}\`\`\`tsx\n${source}\n\`\`\``
    }
    case 'install':
      return `## ${UI[locale].docs.install}\n\n\`\`\`sh\n${installCommand(block.item, 'npm')}\n\`\`\``
    case 'when': {
      const t = UI[locale].docs
      return [
        `### ${t.use}`,
        ...block.use.map((x) => `- ${x[locale]}`),
        '',
        `### ${t.avoid}`,
        ...block.avoid.map((x) => `- ${x[locale]}`),
      ].join('\n')
    }
    case 'props': {
      const t = UI[locale].docs
      const header = `| ${t.prop} | ${t.type} | ${t.default} |`
      const sep = '| --- | --- | --- |'
      const rows = block.rows.map((r) => `| \`${r.name}\` — ${r.description[locale].replace(/\|/g, '\\|')} | \`${r.type.replace(/\|/g, '\\|')}\` | ${r.default ? `\`${r.default.replace(/\|/g, '\\|')}\`` : '—'} |`)
      return [header, sep, ...rows].join('\n')
    }
    case 'index':
      return CATALOG.map((p) => `- **${p.title[locale]}** (\`${p.name ?? p.slug}\`): ${p.signature?.[locale] ?? p.description[locale]}`).join('\n')
  }
}

export function renderPageMarkdown(page: DocPage, locale: Locale): string {
  const parts: string[] = [
    `# ${page.title[locale]}`,
    page.description[locale],
  ]
  if (page.hero && DEMOS[page.hero]) {
    parts.push(`\`\`\`tsx\n${DEMOS[page.hero].source}\n\`\`\``)
  }
  for (const block of page.blocks) parts.push(renderBlock(block, locale))
  return `${parts.join('\n\n')}\n`
}

export function renderChangelogMarkdown(locale: Locale): string {
  const t = UI[locale].changelog
  const parts: string[] = [`# ${t.title}`, t.description]
  for (const rel of RELEASES) {
    parts.push(`## v${rel.version} (${rel.date})\n\n${rel.title[locale]}\n\n${rel.changes.map((c) => `- [${c.kind}] ${c.text[locale]}`).join('\n')}`)
  }
  return `${parts.join('\n\n')}\n`
}

export function openMarkdownInTab(markdown: string) {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
