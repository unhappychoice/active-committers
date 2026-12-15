export const STYLE = `
:root { --bg: #ffffff; --fg: #1a202c; --muted: #718096; --line: #e2e8f0; --accent: #2f855a; --hover: #f7fafc; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #0f1419; --fg: #e2e8f0; --muted: #a0aec0; --line: #2d3748; --accent: #68d391; --hover: #1a202c; }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.5 system-ui, -apple-system, sans-serif; }
main { max-width: 760px; margin: 0 auto; padding: 24px 16px 48px; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
header { margin-bottom: 16px; }
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--fg); font-size: 1.35rem; font-weight: 700; }
.brand:hover { text-decoration: none; }
.brand img { border-radius: 7px; }
h2 { font-size: 1.4rem; margin: 0.6em 0 0.4em; }
.lead { color: var(--muted); }
.locations { columns: 2; padding-left: 1.2em; }
.tabs { display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 1px solid var(--line); margin: 16px 0 8px; }
.tabs a { padding: 6px 12px; border-radius: 6px 6px 0 0; color: var(--muted); }
.tabs a.active { color: var(--fg); border: 1px solid var(--line); border-bottom-color: var(--bg); margin-bottom: -1px; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; }
tbody tr:hover, tbody tr:target { background: var(--hover); }
.count { text-align: right; font-variant-numeric: tabular-nums; }
.user { display: flex; align-items: center; gap: 8px; color: var(--fg); }
.user img { border-radius: 50%; flex-shrink: 0; }
.user small { color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
footer { margin-top: 32px; color: var(--muted); font-size: 0.85rem; }
`;
