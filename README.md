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

1. Descarga el CSV oficial «Itinerarios de la isla de Tenerife» desde
   [datos.tenerife.es](https://datos.tenerife.es) y guárdalo como `raw/itinerarios.csv`.
2. Ejecuta `npm run datos`. Se regenera `data/senderos.json`.
3. Si el script avisa de «permisos sin sendero», revisa los ids en `data/permisos.ts`.

> El GeoJSON del mismo conjunto tiene los valores desplazados respecto a los nombres
> de campo a partir de la cuarta columna. Por eso los atributos se toman **solo del CSV**.
> El GeoJSON se usará únicamente para el trazado del mapa (fase siguiente).

## Permisos y estado

`data/permisos.ts` es una tabla mantenida a mano con los senderos que exigen permiso
o reserva. La app **no conoce el estado en tiempo real**: cada ficha enlaza a
[Tenerife ON](https://www.tenerifeon.es/), la fuente oficial.

## Atribución

Datos: Cabildo Insular de Tenerife — datos.tenerife.es — licencia CC BY 4.0.
Los tiempos son estimaciones propias (4 km/h + desnivel), no oficiales.
