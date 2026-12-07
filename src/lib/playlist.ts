export type MediaKind = 'live' | 'movie' | 'series';
export type MediaItem = { id: string; name: string; url: string; group: string; logo?: string; kind: MediaKind; description?: string };

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function readAttributes(line: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const expression = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]*))/g;
  for (const match of line.matchAll(expression)) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attributes;
}

function classifyMedia(group: string, name: string, url: string, attrs: Record<string, string>): MediaKind {
  const groupText = normalize(group);
  const nameText = normalize(name);
  const urlText = normalize(decodeURIComponent(url));
  const declared = normalize(attrs['tvg-type'] || attrs['media-type'] || attrs['type'] || '');

  // Las etiquetas explícitas del proveedor tienen prioridad sobre las extensiones.
  if (/^(series|serie|tv show|episode)$/.test(declared)) return 'series';
  if (/^(movie|movies|pelicula|peliculas|vod)$/.test(declared)) return 'movie';

  const seriesGroup = /(^|[\\s|/_-])(series?|tv shows?|shows?|temporadas|episodios|anime)([\\s|/_-]|$)/.test(groupText);
  const movieGroup = /(^|[\\s|/_-])(movies?|peliculas?|films?|cinema|cine|vod)([\\s|/_-]|$)/.test(groupText);
  if (seriesGroup) return 'series';
  if (movieGroup) return 'movie';

  // Patrones inequívocos de episodios/temporadas y rutas VOD.
  if (/(?:s\\d{1,2}\\s*e\\d{1,3}|\\d{1,2}x\\d{1,3}|temporada\\s*\\d+|capitulo\\s*\\d+)/i.test(nameText)) return 'series';
  if (/(^|\\/)(series|shows?)(\\/|$)/.test(urlText)) return 'series';
  if (/(^|\\/)(movie|movies|vod|peliculas?)(\\/|$)/.test(urlText)) return 'movie';

  // Algunas listas marcan el tipo en atributos IPTV aunque el grupo sea genérico.
  if (/series?|episode|tvshow/.test(declared)) return 'series';
  if (/movie|film|vod/.test(declared)) return 'movie';

  // No inferimos películas por .mp4/.mkv: muchos canales en vivo usan esos formatos.
  return 'live';
}

export function parseM3U(source: string): MediaItem[] {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  const output: MediaItem[] = [];
  let meta: Record<string, string> | null = null;
  let name = '';

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      meta = readAttributes(line);
      const comma = line.indexOf(',');
      const displayName = comma >= 0 ? line.slice(comma + 1).trim() : '';
      name = displayName || meta['tvg-name'] || meta['name'] || 'Sin nombre';
      continue;
    }

    if (line.startsWith('#EXTGRP:') && meta && !meta['group-title']) {
      meta['group-title'] = line.slice(8).trim();
      continue;
    }

    if (!line.startsWith('#') && meta) {
      const group = meta['group-title'] || meta['category'] || 'Sin categoría';
      const kind = classifyMedia(group, name, line, meta);
      const logo = meta['tvg-logo'] || meta['logo'] || undefined;
      output.push({
        id: line + ':' + output.length,
        name,
        url: line,
        group,
        ...(logo ? { logo } : {}),
        kind
      });
      meta = null;
      name = '';
    }
  }

  return output;
}
