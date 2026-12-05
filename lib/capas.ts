import type * as Leaflet from "leaflet";

/** Centro aproximado de Tenerife. */
export const CENTRO_TENERIFE: [number, number] = [28.29, -16.6];

/**
 * Añade las capas base (IGN topográfico por defecto, OpenStreetMap como alternativa)
 * y el selector de capas. Si el IGN falla repetidamente sin cargar ninguna tesela,
 * cambia solo a OpenStreetMap.
 */
export function anadirCapasBase(L: typeof Leaflet, mapa: Leaflet.Map): void {
  const ign = L.tileLayer(
    "https://www.ign.es/wmts/mapa-raster?service=WMTS&request=GetTile&version=1.0.0&layer=MTN&style=default&tilematrixset=GoogleMapsCompatible&format=image/jpeg&tilematrix={z}&tilerow={y}&tilecol={x}",
    { maxZoom: 18, attribution: "Mapa: © Instituto Geográfico Nacional de España" },
  );
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© colaboradores de OpenStreetMap",
  });

  ign.addTo(mapa);
  L.control.layers({ "Topográfico IGN": ign, OpenStreetMap: osm }, {}, { position: "topright" }).addTo(mapa);

  let errores = 0;
  let cargadas = 0;
  ign.on("tileload", () => {
    cargadas++;
  });
  ign.on("tileerror", () => {
    errores++;
    if (errores >= 4 && cargadas === 0 && mapa.hasLayer(ign)) {
      mapa.removeLayer(ign);
      osm.addTo(mapa);
    }
  });
}
