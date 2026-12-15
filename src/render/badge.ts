const LABEL = "active committers";
const CHAR_WIDTH = 6.6;
const PADDING = 10;

export const badgeSvg = (location: string, tabLabel: string, rank: number | null): string => {
  const message = `${location} ${rank ? `#${rank}` : "unranked"} (${tabLabel.toLowerCase()})`;
  const [left, right] = [textWidth(LABEL), textWidth(message)];
  const color = rank ? "#2f855a" : "#718096";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${left + right}" height="20" role="img" aria-label="${LABEL}: ${message}">
<title>${LABEL}: ${message}</title>
<rect width="${left}" height="20" fill="#2d3748"/><rect x="${left}" width="${right}" height="20" fill="${color}"/>
<g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" text-anchor="middle">
<text x="${left / 2}" y="14">${LABEL}</text><text x="${left + right / 2}" y="14">${message}</text>
</g></svg>
`;
};

const textWidth = (text: string): number => Math.round(text.length * CHAR_WIDTH + PADDING * 2);
