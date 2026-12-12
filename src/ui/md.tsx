import type { ReactNode } from 'react';
// Mini rendu Markdown (titres, listes, tableaux, code, citations, liens) sans dépendance ni innerHTML.
type Go = (target: string) => void;
const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)\s]+\))/g;

function inline(s: string, go: Go, key = 'i'): ReactNode[] {
  return s.split(INLINE).map((p, i) => {
    const k = `${key}${i}`;
    if (!p) return null;
    if (p.startsWith('`')) return <code key={k}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**')) return <b key={k}>{inline(p.slice(2, -2), go, k)}</b>;
    if (p.startsWith('[[')) { const [tg, label] = p.slice(2, -2).split('|'); return <a key={k} href="#" onClick={e => { e.preventDefault(); go(tg.trim()); }}>{(label ?? tg).trim()}</a>; }
    if (p.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p)!;
      return /^https?:\/\//.test(m[2]) ? <a key={k} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a> : <span key={k}>{m[1]}</span>;
    }
    if (p.startsWith('*') && p.length > 2) return <i key={k}>{inline(p.slice(1, -1), go, k)}</i>;
    return p;
  });
}

const cells = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());

export function Markdown({ src, go }: { src: string; go: Go }) {
  const lines = src.replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n');
  const out: ReactNode[] = [];
  for (let i = 0; i < lines.length;) {
    const l = lines[i], k = 'b' + i;
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) {
      const buf: string[] = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; out.push(<pre key={k} dir="ltr"><code>{buf.join('\n')}</code></pre>); continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) { const Tag = `h${Math.min(h[1].length + 1, 5)}` as 'h2'; out.push(<Tag key={k}>{inline(h[2], go, k)}</Tag>); i++; continue; }
    if (/^---+$/.test(l.trim())) { out.push(<hr key={k} />); i++; continue; }
    if (l.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) { if (!/^\|[\s:|-]+\|?$/.test(lines[i])) rows.push(cells(lines[i])); i++; }
      const [head, ...body] = rows;
      out.push(<div key={k} style={{ overflowX: 'auto' }}><table><thead><tr>{head.map((c, j) => <th key={j}>{inline(c, go, k + 'h' + j)}</th>)}</tr></thead>
        <tbody>{body.map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c, go, `${k}r${a}c${j}`)}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (l.startsWith('>')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(<blockquote key={k}>{inline(buf.join(' '), go, k)}</blockquote>); continue;
    }
    const li = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(l);
    if (li) {
      const ordered = /\d/.test(li[2]), items: string[] = [];
      while (i < lines.length) { const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]); if (!m) break; items.push(m[3]); i++; }
      const body = items.map((t, j) => { const c = /^\[( |x)\]\s+(.*)$/i.exec(t); return <li key={j}>{c ? <>{c[1] === ' ' ? '☐ ' : '☑ '}{inline(c[2], go, `${k}l${j}`)}</> : inline(t, go, `${k}l${j}`)}</li>; });
      out.push(ordered ? <ol key={k}>{body}</ol> : <ul key={k}>{body}</ul>); continue;
    }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\||---+$|\s*([-*]|\d+\.)\s)/.test(lines[i])) buf.push(lines[i++]);
    if (!buf.length) { buf.push(l); i++; }
    out.push(<p key={k}>{inline(buf.join(' '), go, k)}</p>);
  }
  return <div className="md">{out}</div>;
}
