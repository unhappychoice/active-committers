import { SITE_URL } from '../config.js';
import { STYLE } from './style.js';

export type PageHead = { title: string; description: string; path: string; absolute?: boolean };

export const layout = (head: PageHead, body: string): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${headTags(head)}
<style>${STYLE}</style></head>
<body><main>
<header><a class="brand" href="index.html"><img src="logo.svg" alt="" width="32" height="32"><span>Active Committers</span></a></header>
${body}
</main></body></html>
`;

export const escape = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

const headTags = ({ title, description, path, absolute }: PageHead): string =>
  [
    ...(absolute ? [`<base href="${SITE_URL}/">`] : []),
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    '<link rel="icon" href="logo.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    `<link rel="canonical" href="${SITE_URL}/${path}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Active Committers">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${SITE_URL}/${path}">`,
    `<meta property="og:image" content="${SITE_URL}/og.png">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="theme-color" content="#0d1117">',
  ].join('\n');
