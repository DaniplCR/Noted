# NOTED para Android

Una app de Android sencilla que lleva **NOTED completo adentro**: no abre la web, funciona sin internet (salvo para buscar discos y fotos) y no depende de Chrome.

## Qué hay acá

| Archivo | Para qué sirve |
|---|---|
| `AndroidManifest.xml` | Nombre, permisos y pantalla de la app. |
| `src/…/MainActivity.java` | Muestra NOTED y lo conecta con el teléfono: elegir archivos, guardar en Descargas, compartir, botón «atrás» y colores de las barras. |
| `src/…/FilesProvider.java` | Les pasa a otras apps los archivos que compartís. |
| `shim/shim.js` | El puente del lado de la página: descargas, compartir, copiar, «atrás» y el aviso de versión nueva. |
| `res/` | Ícono y temas claro y oscuro. |
| `build.ps1` | Arma, alinea y firma `NOTED.apk`. |

## Cómo se arma la APK

Se necesita (una sola vez):

- **Java 17**: `winget install Microsoft.OpenJDK.17`
- **Herramientas de Android** en `%USERPROFILE%\Android\Sdk`, con `platforms;android-35` y `build-tools;35.0.0`.
- **La clave de firma** en `Descargas\NOTED_APK\paquete` (`signing.keystore` y `signing-key-info.txt`).

Después, desde la carpeta del repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File android\build.ps1
```

El script toma `NOTED_4_0_2.html`, `version.json` y los íconos, arma la app y deja `NOTED.apk` en `Descargas\NOTED_APK`. El número de versión sale solo de `VERSION` (por ejemplo, 4.0.46 → código 40046).

## Publicarla

Creá una versión nueva en *Releases* con la etiqueta `android-X.Y.Z` y subí `NOTED.apk`. La app instalada revisa esas versiones y avisa cuando hay una más nueva.

> **Importante:** la clave de firma no está en el repositorio y no se tiene que subir nunca. Sin ella no se puede actualizar la app ya instalada: guardala en un lugar seguro.
