import type { LatLon } from "./simplificar";

function escaparXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Genera un GPX 1.1 con un único track. */
export function generarGpx(nombre: string, puntos: LatLon[], descripcion = ""): string {
  const n = escaparXml(nombre);
  const pts = puntos.map(([lat, lon]) => `      <trkpt lat="${lat}" lon="${lon}"/>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="senderostenerife" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${n}</name>
    <desc>${escaparXml(descripcion)}</desc>
  </metadata>
  <trk>
    <name>${n}</name>
    <trkseg>
${pts}
    </trkseg>
  </trk>
</gpx>
`;
}
