# Código Master PC

Reproductor IPTV de escritorio para Windows 10/11 (x64), construido con Electron, React y TypeScript.

## Funciones iniciales
- Importación local de listas M3U/M3U8.
- Lectura de canales, grupos, logos y nombres desde M3U.
- Conexión Xtream Codes y carga inicial de canales en vivo.
- Reproducción HLS mediante hls.js y reproducción nativa cuando el formato lo permite.
- Búsqueda, filtros por categoría y favoritos.
- Interfaz oscura azul/negro.
- Generación de instalador NSIS para Windows mediante GitHub Actions.

## Desarrollo
Requiere Node.js 22+.

```bash
npm install
npm run dev
```

## Crear instalador
```bash
npm run typecheck
npm run dist:win
```
El instalador se genera en `release/`. También se ejecuta automáticamente el workflow **Build Windows installer** al subir cambios a `main`; el .exe queda como artefacto de GitHub Actions.

## Nota
El usuario debe proporcionar listas y credenciales de servicios IPTV para los que tenga autorización. La app no incluye canales ni contenido de terceros. Las credenciales Xtream se utilizan en memoria durante la sesión; el almacenamiento seguro persistente y la importación de VOD/series quedan para la siguiente etapa.