import { makeXtreamUrl } from './playlist';
export type XtreamCredentials = { server: string; username: string; password: string };
export async function xtreamRequest<T>(c: XtreamCredentials, action = ''): Promise<T> {
  const response = await fetch(makeXtreamUrl(c.server, c.username, c.password, action));
  if (!response.ok) throw new Error('El servidor respondió ' + response.status);
  return response.json() as Promise<T>;
}
export async function loadXtreamCatalog(c: XtreamCredentials) {
  const [live, movies, series] = await Promise.all([
    xtreamRequest<any[]>(c, 'get_live_streams'), xtreamRequest<any[]>(c, 'get_vod_streams'), xtreamRequest<any[]>(c, 'get_series')
  ]);
  return { live, movies, series };
}