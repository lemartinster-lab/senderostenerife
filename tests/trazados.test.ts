import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { desdeGeoJson, redondear, simplificar, type LatLon } from "../lib/simplificar";
import { generarGpx } from "../lib/gpx";
import { leerTrazado, leerTrazadosGenerales } from "../lib/trazados";
import { SENDEROS } from "../lib/senderos";

describe("simplificar", () => {
  it("elimina puntos alineados y conserva extremos", () => {
    const recta: LatLon[] = Array.from({ length: 50 }, (_, i) => [28.3, -16.5 + i * 0.0001]);
    const r = simplificar(recta, 5);
    expect(r).toEqual([recta[0], recta[49]]);
  });

  it("conserva un vértice que se desvía más que la tolerancia", () => {
    // Pico de ~111 m hacia el norte en mitad de la línea
    const pts: LatLon[] = [
      [28.3, -16.5],
      [28.301, -16.499],
      [28.3, -16.498],
    ];
    expect(simplificar(pts, 10)).toHaveLength(3);
    expect(simplificar(pts, 500)).toHaveLength(2);
  });

  it("convierte de GeoJSON [lon, lat] a [lat, lon] y redondea a 5 decimales", () => {
    expect(desdeGeoJson([[-16.53873610038, 28.20719839955]])).toEqual([[28.20719839955, -16.53873610038]]);
    expect(redondear([[28.207198399, -16.538736100]])).toEqual([[28.2072, -16.53874]]);
  });
});

describe("gpx", () => {
  it("genera GPX válido y escapa caracteres especiales", () => {
    const gpx = generarGpx('Ruta "A" & <B>', [
      [28.1, -16.1],
      [28.2, -16.2],
    ]);
    expect(gpx).toContain('<gpx version="1.1"');
    expect(gpx).toContain("Ruta &quot;A&quot; &amp; &lt;B&gt;");
    expect(gpx.match(/<trkpt /g)).toHaveLength(2);
  });
});

describe("trazados generados", () => {
  it("existe un trazado por sendero, dentro de Tenerife", () => {
    expect(existsSync("data/trazados")).toBe(true);
    for (const s of SENDEROS) {
      const t = leerTrazado(s.id);
      expect(t, s.id).not.toBeNull();
      expect(t!.length, s.id).toBeGreaterThanOrEqual(2);
      for (const [lat, lon] of t!) {
        expect(lat).toBeGreaterThan(27.9);
        expect(lat).toBeLessThan(28.65);
        expect(lon).toBeGreaterThan(-17.0);
        expect(lon).toBeLessThan(-16.05);
      }
    }
  });

  it("el mapa general incluye todos los senderos", () => {
    const g = leerTrazadosGenerales();
    expect(g).toHaveLength(SENDEROS.length);
    expect(new Set(g.map((t) => t.id))).toEqual(new Set(SENDEROS.map((s) => s.id)));
  });
});
