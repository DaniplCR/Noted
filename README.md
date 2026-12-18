<p align="center">
  <img src="docs/banner.svg" alt="NOTED · tu archivo musical" width="100%">
</p>

<p align="center">
  <a href="https://daniplcr.github.io/Noted/"><img alt="Abrir NOTED" src="https://img.shields.io/badge/Abrir_NOTED-en_el_navegador-ee6a55?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Versión" src="https://img.shields.io/badge/versi%C3%B3n-4.0.57-ee6a55?style=flat-square">
  <img alt="Funciona sin internet" src="https://img.shields.io/badge/funciona-sin_internet-2a2a30?style=flat-square">
  <img alt="Tus datos en tu dispositivo" src="https://img.shields.io/badge/tus_datos-en_tu_dispositivo-2a2a30?style=flat-square">
</p>

---

## ¿Qué es NOTED?

NOTED es tu archivo musical personal. Calificás cada disco **canción por canción**, y NOTED arma tu historia: qué escuchaste, qué te gustó más y cómo fue cambiando tu gusto.

No hace falta cuenta. Todo lo que guardás queda **en tu dispositivo**.

## Lo que podés hacer

| | |
|---|---|
| ⭐ **Calificar** | Ponele nota a cada canción y mirá la curva del disco. |
| 💿 **Biblioteca** | Todos tus discos y canciones, con búsqueda, filtros y etiquetas. |
| 🎤 **Artistas** | Un perfil con foto para cada artista, con niveles de oro, platino y diamante a medida que completás su discografía. |
| 📋 **Listas y pendientes** | Armá listas y guardá lo que querés escuchar después. |
| 🏆 **Logros y perfil musical** | Estadísticas, rachas y un resumen de tu gusto. |
| 🎨 **Identidades** | 18 estilos visuales para que NOTED se vea como vos querés. |
| 🖼️ **Pósters e imágenes** | Tres editores a elección: el original, un estudio con 16 estilos (también fondos de pantalla para celular y compu) y PRO, un lienzo libre con capas, recorte, efectos, gráficos con tus notas, páginas y descarga en PNG, JPG, PDF o video. Sumá el código de Spotify y copiá la imagen o descargala. También podés compartir un artista o tu perfil. |
| 🎧 **Para escuchar** | Abrí cada disco o artista en Spotify, Apple Music o YouTube Music. |
| 🌎 **Español o inglés** | Elegí el idioma en Configuración. |
| 💾 **Respaldos** | Guardá una copia de todo y llevala a otro dispositivo. |

## Cómo instalarla

1. Abrí **[daniplcr.github.io/Noted](https://daniplcr.github.io/Noted/)**.
2. En el menú del navegador, elegí **«Agregar a la pantalla de inicio»** o **«Instalar»**.
3. Se actualiza sola cada vez que sale una versión nueva.


## Tus datos

- Viven en tu dispositivo, dentro del navegador. No se suben a ningún servidor.
- NOTED solo se conecta a internet para buscar discos, portadas y fotos en catálogos públicos de música.
- Hacé un respaldo de vez en cuando: si borrás los datos del navegador, el respaldo es lo que te salva.

## Cómo está ordenado el repositorio

```
Noted/
├── index.html             → abre la app
├── NOTED_4_0_2.html       → la app completa (un solo archivo)
├── manifest.webmanifest   → nombre, colores e íconos para instalarla
├── sw.js                  → hace que funcione sin internet y avisa de versiones nuevas
├── version.json           → la versión publicada
├── icons/                 → íconos de la app
├── docs/                  → imágenes de este README
└── CHANGELOG.md           → todas las versiones, de la más nueva a la primera
```

> El nombre `NOTED_4_0_2.html` queda fijo a propósito: la app instalada en los celulares apunta a ese archivo.

## Publicar una versión nueva

1. Subí `VERSION` dentro de `NOTED_4_0_2.html`, el nombre de caché `V` en `sw.js` y `version.json`.
2. Sumá la versión al historial de la app (también se ve en [CHANGELOG.md](CHANGELOG.md)).
3. Subí los cambios a `main`: GitHub Pages publica la web en un minuto.

## Historial

Las novedades de cada versión están en **[CHANGELOG.md](CHANGELOG.md)** y dentro de la app, en **Configuración → Historial**.
