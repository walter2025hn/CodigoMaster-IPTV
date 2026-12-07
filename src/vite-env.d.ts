/// <reference types="vite/client" />
interface Window {
  desktop: {
    toggleFullscreen: () => Promise<void>;
    openPlaylist: () => Promise<{ path: string; content: string } | null>;
    loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => Promise<{ live: any[]; movies: any[]; series: any[]; credentials: { server: string; username: string; password: string } }>;
  };
}