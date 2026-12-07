/// <reference types="vite/client" />
interface Window { desktop: { openPlaylist: () => Promise<{path:string;content:string}|null>; savePlaylist: (content:string) => Promise<boolean> } }