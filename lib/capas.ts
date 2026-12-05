import type * as Leaflet from "leaflet";

/** Centro aproximado de Tenerife. */
export const CENTRO_TENERIFE: [number, number] = [28.29, -16.6];

const WMTS_IGN = (servicio: string, capa: string, formato: string) =>
  `https://www.ign.es/wmts/${servicio}?service=WMTS&request=GetTile&version=1.0.0&layer=${capa}&style=default&tilematrixset=GoogleMapsCompatible&format=${formato}&tilematrix={z}&tilerow={y}&tilecol={x}`;

const ATRIBUCION_IGN = "Mapa: © Instituto Geográfico Nacional de España";

/**
 * Añade las capas base y el selector:
 *  - «IGN Base» (por defecto): mapa base vectorial del IGN, bien alineado a cualquier escala.
 *  - «Topográfico IGN» (MTN): curvas de nivel; a escala pequeña usa un mapa muy generalizado
 *    que no coincide con los trazados, por eso no es el predeterminado.
 *  - OpenStreetMap: alternativa y respaldo automático si el IGN no responde.
 */
export function anadirCapasBase(L: typeof Leaflet, mapa: Leaflet.Map): void {
  const ignBase = L.tileLayer(WMTS_IGN("ign-base", "IGNBaseTodo", "image/png"), {
    maxZoom: 19,
    maxNativeZoom: 18,
    attribution: ATRIBUCION_IGN,
  });
  const topografico = L.tileLayer(WMTS_IGN("mapa-raster", "MTN", "image/jpeg"), {
    maxZoom: 19,
    maxNativeZoom: 18,
    attribution: ATRIBUCION_IGN,
  });
  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© colaboradores de OpenStreetMap",
  });

  ignBase.addTo(mapa);
  L.control
    .layers({ "IGN Base": ignBase, "Topográfico IGN": topografico, OpenStreetMap: osm }, {}, { position: "topright" })
    .addTo(mapa);

  // Respaldo: si el IGN falla repetidamente sin cargar ninguna tesela, pasa a OpenStreetMap
  let errores = 0;
  let cargadas = 0;
  ignBase.on("tileload", () => {
    cargadas++;
  });
  ignBase.on("tileerror", () => {
    errores++;
    if (errores >= 4 && cargadas === 0 && mapa.hasLayer(ignBase)) {
      mapa.removeLayer(ignBase);
      osm.addTo(mapa);
    }
  });
}
