export type MediaKind = 'live' | 'movie' | 'series';
export type MediaItem = { id: string; name: string; url: string; group: string; logo?: string; kind: MediaKind; description?: string };
export function parseM3U(source: string): MediaItem[] {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  const output: MediaItem[] = [];
  let meta: Record<string, string> | null = null;
  let name = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTINF:')) {
      meta = {};
      for (const match of line.matchAll(/([\w-]+)="([^"]*)"/g)) meta[match[1].toLowerCase()] = match[2];
      name = line.slice(line.lastIndexOf(',') + 1).trim() || meta['tvg-name'] || 'Sin nombre';
    } else if (!line.startsWith('#') && meta) {
      const group = meta['group-title'] || 'Sin categoría';
      const lower = group.toLowerCase();
      const kind: MediaKind = /serie|series|tv show/.test(lower) ? 'series' : /pel[ií]cula|movie|vod|cinema/.test(lower) ? 'movie' : 'live';
      output.push({ id: line + output.length, name, url: line, group, logo: meta['tvg-logo'], kind });
      meta = null;
    }
  }
  return output;
}
