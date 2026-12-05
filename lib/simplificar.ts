/** Punto en orden [latitud, longitud] (el que usa Leaflet). */
export type LatLon = [number, number];

const R = 6371000; // radio terrestre medio en metros

/**
 * Proyección equirectangular local a metros. Para distancias de pocos km
 * (un sendero) el error es despreciable.
 */
function aMetros([lat, lon]: LatLon, lat0: number): [number, number] {
  const rad = Math.PI / 180;
  return [lon * rad * R * Math.cos(lat0 * rad), lat * rad * R];
}

function distanciaASegmento(p: [number, number], a: [number, number], b: [number, number]): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const largo2 = dx * dx + dy * dy;
  if (largo2 === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / largo2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/**
 * Douglas-Peucker con tolerancia en metros. Conserva siempre el primer y el
 * último punto. Iterativo para no desbordar la pila en trazados largos.
 */
export function simplificar(puntos: LatLon[], toleranciaM: number): LatLon[] {
  if (puntos.length <= 2) return puntos.slice();
  const lat0 = puntos.reduce((s, p) => s + p[0], 0) / puntos.length;
  const m = puntos.map((p) => aMetros(p, lat0));
  const conservar = new Uint8Array(puntos.length);
  conservar[0] = 1;
  conservar[puntos.length - 1] = 1;

  const pila: [number, number][] = [[0, puntos.length - 1]];
  while (pila.length > 0) {
    const [ini, fin] = pila.pop()!;
    let maxD = -1;
    let idx = -1;
    for (let i = ini + 1; i < fin; i++) {
      const d = distanciaASegmento(m[i], m[ini], m[fin]);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (idx !== -1 && maxD > toleranciaM) {
      conservar[idx] = 1;
      pila.push([ini, idx], [idx, fin]);
    }
  }
  return puntos.filter((_, i) => conservar[i] === 1);
}

/** Redondea a 5 decimales (≈1 m), suficiente para senderismo y reduce el peso. */
export function redondear(puntos: LatLon[]): LatLon[] {
  return puntos.map(([lat, lon]) => [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5]);
}

/** Convierte coordenadas GeoJSON [lon, lat] a [lat, lon]. */
export function desdeGeoJson(coords: number[][]): LatLon[] {
  return coords.map((c) => [c[1], c[0]]);
}
