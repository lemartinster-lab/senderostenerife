# Senderos de Tenerife

App web personal (Next.js, instalable como PWA) para consultar los 184 senderos a pie
de la red señalizada del Cabildo de Tenerife: buscador, filtros por zona, distancia,
desnivel, tipo y permisos, y una ficha por sendero.

## Puesta en marcha

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm test             # vitest
```

## Actualizar los datos (una vez al mes)

1. Descarga el CSV y el GeoJSON oficiales «Itinerarios de la isla de Tenerife» desde
   [datos.tenerife.es](https://datos.tenerife.es) y guárdalos como `raw/itinerarios.csv`
   y `raw/itinerarios.geojson`.
2. Ejecuta `npm run datos`. Se regeneran `data/senderos.json`, `data/trazados/*.json`
   (un trazado por sendero, aligerado a ~10 m) y `data/trazados-general.json` (~40 m).
3. Si el script avisa de «permisos sin sendero» o «sin trazado», revísalo antes de publicar.

> El GeoJSON tiene los valores desplazados respecto a los nombres de campo a partir de
> la cuarta columna. Los atributos se toman **solo del CSV**; del GeoJSON se usan la
> matrícula y el nombre (que sí están bien) para cruzarlos, y la geometría.
> El GeoJSON (14 MB) no se versiona.

## Mapas

- Ficha: trazado con inicio/fin, botón «Cómo llegar al inicio» (Google Maps) y descarga GPX
  (`/sendero/<id>/gpx`).
- `/mapa`: todos los senderos coloreados por zona; los que exigen permiso, en discontinua.
- Cartografía: «IGN Base» por defecto (bien alineado a cualquier escala), «Topográfico IGN»
  (curvas de nivel; a escala de isla entera no coincide con los trazados) y OpenStreetMap. Si el IGN
  no responde, la app cambia sola a OpenStreetMap.

## Permisos y estado

`data/permisos.ts` es una tabla mantenida a mano con los senderos que exigen permiso
o reserva. La app **no conoce el estado en tiempo real**: cada ficha enlaza a
[Tenerife ON](https://www.tenerifeon.es/), la fuente oficial.

## Atribución

Datos: Cabildo Insular de Tenerife — datos.tenerife.es — licencia CC BY 4.0.
Los tiempos son estimaciones propias (4 km/h + desnivel), no oficiales.
