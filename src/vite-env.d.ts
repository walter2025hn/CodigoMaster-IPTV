/// <reference types="vite/client" />
interface Window {
  desktop: {
    toggleFullscreen: () => Promise<void>;
    openPlaylist: () => Promise<{ path: string; content: string } | null>;
    fetchPlaylistUrl: (url: string) => Promise<{ content: string; name: string }>;
    loadSavedPlaylists: () => Promise<{ id: string; name: string; items: import('./lib/playlist').MediaItem[] }[]>;
    saveSavedPlaylists: (lists: { id: string; name: string; items: import('./lib/playlist').MediaItem[] }[]) => Promise<boolean>;
    loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => Promise<{ live: any[]; movies: any[]; series: any[]; credentials: { server: string; username: string; password: string } }>;
  };
}