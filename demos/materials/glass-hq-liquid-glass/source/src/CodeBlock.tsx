import { useState } from 'react';
import type { ReactNode } from 'react';
import { CheckIcon, CopyIcon } from './icons';

export interface CodeTab {
  label: string;
  language?: string;
  file?: string;
  code: string;
}

const TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|export|from|function|return|const|let|var|true|false|null|undefined|as|type)\b|<\/?[A-Za-z][A-Za-z0-9]*|\b[a-zA-Z-]+(?==))/g;

function highlightLine(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    const tok = m[0];
    let cls = 'tok-plain';
    if (tok.startsWith('//') || tok.startsWith('/*')) cls = 'tok-comment';
    else if (tok.startsWith('"') || tok.startsWith("'")) cls = 'tok-string';
    else if (tok.startsWith('<')) cls = 'tok-tag';
    else if (/^(import|export|from|function|return|const|let|var|true|false|null|undefined|as|type)$/.test(tok)) cls = 'tok-kw';
    else cls = 'tok-attr';
    out.push(
      <span key={key++} className={cls}>
        {tok}
      </span>,
    );
    last = idx + tok.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeCard({
  tabs,
  file,
  code,
}: {
  tabs?: readonly CodeTab[];
  file?: string;
  code?: string;
}) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const currentTab = tabs ? tabs[active] ?? tabs[0] : undefined;
  const shownCode = currentTab ? currentTab.code : (code ?? '');
  const shownFile = currentTab ? currentTab.file : file;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shownCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const sel = window.getSelection();
      if (sel) sel.removeAllRanges();
    }
  };

  return (
    <div className="code-card">
      <div className="code-card-head">
        {tabs ? (
          <div className="code-tabs" role="tablist">
            {tabs.map((tab, idx) => (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={idx === active}
                className={idx === active ? 'code-tab active' : 'code-tab'}
                onClick={() => setActive(idx)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="code-file">{shownFile ? `// ${shownFile}` : ''}</span>
        )}
        <button
          type="button"
          className="code-copy"
          onClick={onCopy}
          aria-label={copied ? '已复制' : '复制代码'}
          title={copied ? '已复制' : '复制代码'}
        >
          {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
        </button>
      </div>
      {tabs && shownFile && <div className="code-subfile">// {shownFile}</div>}
      <pre className="code-pre">
        <code>{highlightLine(shownCode)}</code>
      </pre>
    </div>
  );
}
