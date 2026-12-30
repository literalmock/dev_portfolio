import fs from 'node:fs';
import path from 'node:path';
import { Marked, type Tokens } from 'marked';
import { codeToHtml } from 'shiki';
import type { Plugin } from 'vite';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';

/** Splits the optional `key: value` block between --- lines from the Markdown below it. */
function split(source: string) {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const block = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  const data: Record<string, string> = {};
  for (const line of block?.[1].split('\n') ?? []) {
    const pair = line.match(/^(\w+):\s*(.*?)\s*$/);
    if (pair) data[pair[1].toLowerCase()] = pair[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return { data, body: block ? text.slice(block[0].length) : text };
}

async function compile(file: string) {
  const { data, body } = split(fs.readFileSync(file, 'utf8'));
  const name = path.basename(file, '.md');
  const headings: { id: string; text: string; depth: number }[] = [];
  const images: string[] = [];
  const missing: string[] = [];
  const used = new Map<string, number>();
  let firstTitle = '', excerpt = '';

  const marked = new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type !== 'code') return;
      const themes = { light: 'github-light', dark: 'github-dark' };
      const lang = (token.lang ?? '').split(/\s/)[0] || 'text';
      (token as Tokens.Code & { html?: string }).html = await codeToHtml(token.text, { lang, themes, defaultColor: false })
        .catch(() => codeToHtml(token.text, { lang: 'text', themes, defaultColor: false }));
    },
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens), text = plain(html);
        // The first "# Title" is shown in the page header, so it is not repeated here.
        if (depth === 1 && !firstTitle && !headings.length) { firstTitle = text; return ''; }
        const base = slugify(text), seen = used.get(base) ?? 0;
        used.set(base, seen + 1);
        const id = seen ? `${base}-${seen + 1}` : base, level = Math.max(2, depth);
        if (level < 4) headings.push({ id, text, depth: level });
        return `<h${level} id="${id}">${html}</h${level}>\n`;
      },
      paragraph({ tokens }) {
        const html = this.parser.parseInline(tokens);
        excerpt ||= plain(html);
        return `<p>${html}</p>\n`;
      },
      code(token: Tokens.Code & { html?: string }) {
        const lang = (token.lang ?? '').split(/\s/)[0];
        return `<div class="code"><div class="code-bar"><span>${escape(lang || 'text')}</span><button type="button" data-copy>Copy</button></div>${token.html}</div>\n`;
      },
      table(token) {
        const row = (cells: Tokens.TableCell[], tag: string) => `<tr>${cells.map((c) => `<${tag}${c.align ? ` style="text-align:${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
        return `<div class="table-wrap" tabindex="0"><table><thead>${row(token.header, 'th')}</thead><tbody>${token.rows.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`;
      },
      link({ href, title, tokens }) {
        const away = /^https?:\/\//.test(href) ? ' target="_blank" rel="noreferrer"' : '';
        return `<a href="${escape(href)}"${title ? ` title="${escape(title)}"` : ''}${away}>${this.parser.parseInline(tokens)}</a>`;
      },
      image({ href, title, text }) {
        let src = escape(href);
        if (!/^([a-z]+:|\/)/i.test(href)) {
          const target = path.resolve(path.dirname(file), decodeURI(href));
          if (fs.existsSync(target)) src = `__IMG${images.push(target) - 1}__`; else missing.push(href);
        }
        return `<img src="${src}" alt="${escape(text)}" loading="lazy" decoding="async">${title ? `<span class="caption">${escape(title)}</span>` : ''}`;
      },
    },
  });

  const html = await marked.parse(body);
  const words = plain(html.replace(/<div class="code">[\s\S]*?<\/pre><\/div>/g, ' ')).split(/\s+/).filter(Boolean).length;
  const date = (data.date ?? name.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? '').slice(0, 10);
  const summary = data.description || excerpt;
  return {
    html, images, missing,
    draft: data.draft === 'true',
    meta: {
      slug: slugify(name.replace(/^\d{4}-\d{2}-\d{2}-/, '')),
      title: data.title || firstTitle || name.replace(/[-_]+/g, ' '),
      description: summary.length > 180 ? `${summary.slice(0, 177).trimEnd()}...` : summary,
      date: Number.isNaN(Date.parse(date)) ? '' : date,
      minutes: Math.max(1, Math.round(words / 220)),
      draft: data.draft === 'true',
      headings,
    },
  };
}

/** Turns blogs/*.md into HTML at build time. `?meta` gives the list entry, `?body` the article.
    Posts marked `draft: true` show on localhost only and are left out of production builds. */
export default function blog(): Plugin {
  let building = false;
  return {
    name: 'blog-markdown',
    enforce: 'pre',
    configResolved(config) { building = config.command === 'build'; },
    async load(id) {
      const [file, query] = id.split('?');
      if (!file.endsWith('.md') || (query !== 'meta' && query !== 'body')) return;
      this.addWatchFile(file);
      const post = await compile(file);
      if (building && post.draft) return `export default ${query === 'meta' ? 'null' : '""'}`;
      if (query === 'meta') return `export default ${JSON.stringify(post.meta)}`;
      post.missing.forEach((src) => this.warn(`${path.basename(file)}: image not found: ${src}`));
      const imports = post.images.map((src, i) => `import img${i} from ${JSON.stringify(src)};`).join('\n');
      return `${imports}\nexport default ${JSON.stringify(post.html).replace(/__IMG(\d+)__/g, '" + img$1 + "')}`;
    },
  };
}
