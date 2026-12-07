export type Channel = { name: string; url: string; group: string; logo?: string; tvgId?: string };
export function parseM3U(text: string): Channel[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/); const items: Channel[] = [];
  let pending: Partial<Channel> | null = null;
  for (const raw of lines) {
    const line = raw.trim(); if (!line) continue;
    if (line.startsWith('#EXTINF:')) {
      const attrs: Record<string,string> = {};
      for (const m of line.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
      const name = line.slice(line.lastIndexOf(',') + 1).trim() || attrs['tvg-name'] || 'Sin nombre';
      pending = { name, group: attrs['group-title'] || 'Sin categoría', logo: attrs['tvg-logo'], tvgId: attrs['tvg-id'] };
    } else if (!line.startsWith('#') && pending) { items.push({ name: pending.name || 'Sin nombre', group: pending.group || 'Sin categoría', logo: pending.logo, tvgId: pending.tvgId, url: line }); pending = null; }
  }
  return items;
}
export function makeXtreamUrl(server: string, username: string, password: string, action: string) {
  const base = server.trim().replace(/\/+$/, ''); return base + '/player_api.php?username=' + encodeURIComponent(username) + '&password=' + encodeURIComponent(password) + (action ? '&action=' + encodeURIComponent(action) : '');
}
