export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
export const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

export const themes = {
  dark: {
    text: '#E6EDF3', muted: '#7D8590', track: '#262C36', surface: '#11161D',
    amber: '#FFB020', cyan: '#4CC9F0', red: '#FF6B6B', green: '#3FB950',
  },
  light: {
    text: '#1F2328', muted: '#656D76', track: '#D8DEE4', surface: '#F6F8FA',
    amber: '#C77700', cyan: '#0A84A8', red: '#CF3B3B', green: '#1A7F37',
  },
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const svg = (w, h, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
${body}
</svg>
`;

// Elements keep their final state by default; animations only add the entrance.
export const reduced = `@media (prefers-reduced-motion: reduce){*{animation:none!important}}`;
