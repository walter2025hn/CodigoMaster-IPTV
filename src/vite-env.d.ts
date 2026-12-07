/// <reference types="vite/client" />
interface Window {
  desktop: {
    toggleFullscreen: () => Promise<void>;
    openPlaylist: () => Promise<{ path: string; content: string } | null>;\n    fetchPlaylistUrl: (url: string) => Promise<{ content: string; name: string }>;
    loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => Promise<{ live: any[]; movies: any[]; series: any[]; credentials: { server: string; username: string; password: string } }>;
  };
}