/// <reference types="vite/client" />
interface Window {
  desktop: {
    openPlaylist: () => Promise<{ path: string; content: string } | null>;
    loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => Promise<{ live: any[]; movies: any[]; series: any[]; credentials: { server: string; username: string; password: string } }>;
  };
}