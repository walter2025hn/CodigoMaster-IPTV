# Código Master PC IPTV

Reproductor IPTV de escritorio para Windows 10/11 x64, creado con Electron, React y TypeScript.

## Primera etapa
- Arquitectura Electron segura: context isolation, sandbox y sin Node en renderer.
- Importar listas M3U/M3U8 locales.
- Leer nombres, grupos, logos y enlaces.
- Conectar mediante Xtream Codes.
- Catálogo separado en Canales, Películas y Series.
- Reproducción HLS, búsqueda, filtros y favoritos.
- GitHub Actions para compilar instalador Windows.

## Desarrollo
Requiere Node.js 22 o posterior.

```bash
npm install
npm run dev
```

## Instalador Windows
```bash
npm run dist:win
```
El instalador se guarda en `release/`. GitHub Actions también lo publica como artefacto del workflow.

## Contenido y privacidad
La aplicación no incluye listas ni canales. El usuario debe añadir contenido y servicios que esté autorizado a utilizar. Las credenciales Xtream se procesan localmente durante la sesión y no se envían a Código Master.