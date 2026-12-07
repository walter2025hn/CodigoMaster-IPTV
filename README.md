# Código Master PC IPTV

Aplicación IPTV de escritorio para Windows 10/11 x64, construida desde una base limpia con Electron, React y TypeScript.

## Primera etapa
- Base de escritorio segura con Electron (context isolation y sin Node en renderer).
- Importar listas locales M3U/M3U8.
- Leer canales, categorías, logos y metadatos de M3U.
- Conectar mediante Xtream Codes.
- Catálogo organizado por Canales, Películas y Series.
- Reproducción HLS, búsqueda, categorías y favoritos.
- Workflow de GitHub Actions para generar instalador Windows.

## Requisitos de desarrollo
Node.js 22 o posterior.

```bash
npm install
npm run dev
```

## Crear instalador
```bash
npm run dist:win
```
El instalador se guarda en `release/`. En GitHub Actions se publica como artefacto del workflow **Build Windows Installer**.

## Privacidad y contenido
La aplicación no incluye listas, canales ni credenciales. El usuario debe añadir servicios y listas que esté autorizado a utilizar. Las credenciales de Xtream se procesan en la sesión; no se envían a Código Master ni a un servidor externo.