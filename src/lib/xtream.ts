import type { MediaItem } from './playlist';
type Credentials = { server: string; username: string; password: string };
export function mapXtreamCatalog(data: { live: any[]; movies: any[]; series: any[]; credentials: Credentials }): MediaItem[] {
  const { server, username, password } = data.credentials; const root = server.replace(/\/+$/, '');
  const map = (items: any[], kind: MediaItem['kind']): MediaItem[] => items.map(item => { const id = String(item.stream_id ?? item.series_id ?? item.id ?? ''); const ext = item.container_extension || 'mp4'; const path = kind === 'live' ? 'live' : kind === 'movie' ? 'movie' : 'series'; return { id: kind + ':' + id, name: item.name || item.title || 'Sin nombre', url: root + '/' + path + '/' + encodeURIComponent(username) + '/' + encodeURIComponent(password) + '/' + id + (kind === 'live' ? '.m3u8' : '.' + ext), group: item.category_name || (kind === 'live' ? 'Canales' : kind === 'movie' ? 'Películas' : 'Series'), logo: item.stream_icon || item.cover || item.movie_image, kind, description: item.plot || item.overview || '' }; });
  return [...map(data.live, 'live'), ...map(data.movies, 'movie'), ...map(data.series, 'series')];
}