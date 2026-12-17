# Essentia Ts

Tabla periódica interactiva para alumnos de Telesecundaria. App de Android que funciona sin internet.

- Tabla de 118 elementos con filtros por familia y ficha de cada elemento (modelo de Bohr animado, propiedades, notas).
- Buscar y ordenar por número, nombre, masa, electronegatividad o punto de fusión.
- Laboratorio: construir átomos (protones, neutrones, electrones) y formar moléculas con su estructura de Lewis.
- Aprende Lewis: 6 temas con ejemplos y ejercicios paso a paso.
- Quiz y tarjetas de repaso.
- Herramientas: masa molar, comparar elementos, solubilidad, diagrama de Moeller, glosario.

**Descargar el APK:** https://github.com/erickrore2-blip/essentia-ts/releases/latest/download/EssentiaTs.apk

Se compila solo con GitHub Actions en cada cambio de la rama `main` (`.github/workflows/android.yml`).

La pantalla de inicio de las apps "Ts" está en `src/ts-brand/` y el logotipo en `public/ts-brand/logo.png`.

Datos de los elementos: [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) (CC BY-SA 3.0).

## Realidad aumentada

En **Más › Realidad aumentada** se abre la cámara: al apuntar a una tarjeta impresa, la molécula aparece en 3D encima.
Las tarjetas usan marcadores ArUco (diccionario ARUCO_MIP_36h12, ids 0–24); la detección usa [js-aruco2](https://github.com/damianofalcioni/js-aruco2) (MIT), incluida en `public/vendor/aruco`.
La tarjeta 0 es "libre": muestra el compuesto elegido en la app.
