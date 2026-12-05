/**
 * Genera los datos de la app a partir de los archivos del Cabildo:
 *   - data/senderos.json            ← atributos (del CSV)
 *   - data/trazados/<id>.json       ← trazado de cada sendero (del GeoJSON, aligerado a ~10 m)
 *   - data/trazados-general.json    ← todos los trazados muy simplificados (~40 m) para el mapa general
 *
 * Uso: npm run datos   (lee raw/itinerarios.csv y, si existe, raw/itinerarios.geojson)
 *
 * El GeoJSON del Cabildo tiene los valores desplazados a partir de la 4ª columna:
 * de él solo se usan matrícula y nombre (que sí están bien) para el cruce, y la geometría.
 *
 * Fuente: https://datos.tenerife.es — "Itinerarios de la isla de Tenerife",
 * Cabildo Insular de Tenerife, licencia CC BY 4.0. Se actualiza mensualmente.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { transformarCsv } from "../lib/transformar";
import { desdeGeoJson, redondear, simplificar } from "../lib/simplificar";
import { PERMISOS } from "../data/permisos";

const TOLERANCIA_FICHA_M = 10;
const TOLERANCIA_GENERAL_M = 40;

const entradaCsv = resolve(process.argv[2] ?? "raw/itinerarios.csv");
const entradaGeo = resolve(process.argv[3] ?? "raw/itinerarios.geojson");
const salida = resolve("data/senderos.json");
const dirTrazados = resolve("data/trazados");

const senderos = transformarCsv(readFileSync(entradaCsv, "utf-8")).sort((a, b) =>
  a.nombre.localeCompare(b.nombre, "es"),
);

const ids = new Set(senderos.map((s) => s.id));
const huerfanos = Object.keys(PERMISOS).filter((id) => !ids.has(id));
if (huerfanos.length > 0) {
  console.error(`⚠ Permisos sin sendero correspondiente: ${huerfanos.join(", ")}`);
  process.exitCode = 1;
}

mkdirSync(dirname(salida), { recursive: true });
writeFileSync(
  salida,
  JSON.stringify(
    { generado: new Date().toISOString().slice(0, 10), fuente: "datos.tenerife.es (CC BY 4.0)", senderos },
    null,
    1,
  ) + "\n",
);
console.log(`✓ ${senderos.length} senderos → ${salida}`);

// --- Trazados -----------------------------------------------------------------
if (!existsSync(entradaGeo)) {
  console.log(`ℹ No hay ${entradaGeo}: se mantienen los trazados existentes.`);
} else {
  type Feature = {
    properties: { itinerario_matricula?: string | null; itinerario_nombre?: string | null; itinerario_clase?: string };
    geometry: { type: string; coordinates: number[][] | number[][][] } | null;
  };
  const texto = readFileSync(entradaGeo, "utf-8").replace(/^﻿/, "");
  const geo = JSON.parse(texto) as { features: Feature[] };

  const clave = (m: string | null | undefined, n: string | null | undefined) => `${(m ?? "").trim()}||${(n ?? "").trim()}`;
  const porClave = new Map<string, Feature>();
  for (const f of geo.features) {
    if (f.properties.itinerario_clase !== "Sendero") continue;
    porClave.set(clave(f.properties.itinerario_matricula, f.properties.itinerario_nombre), f);
  }

  rmSync(dirTrazados, { recursive: true, force: true });
  mkdirSync(dirTrazados, { recursive: true });

  const general: { id: string; nombre: string; zona: string; puntos: [number, number][] }[] = [];
  let sinTrazado = 0;
  let puntosOrig = 0;
  let puntosFicha = 0;

  for (const s of senderos) {
    const f = porClave.get(clave(s.matricula, s.nombre));
    if (!f?.geometry) {
      sinTrazado++;
      console.error(`⚠ Sin trazado: ${s.id} (${s.nombre})`);
      continue;
    }
    // LineString o MultiLineString (se unen los tramos en orden)
    const coords =
      f.geometry.type === "MultiLineString"
        ? (f.geometry.coordinates as number[][][]).flat()
        : (f.geometry.coordinates as number[][]);
    const puntos = desdeGeoJson(coords);
    const ficha = redondear(simplificar(puntos, TOLERANCIA_FICHA_M));
    const resumen = redondear(simplificar(puntos, TOLERANCIA_GENERAL_M));
    puntosOrig += puntos.length;
    puntosFicha += ficha.length;
    writeFileSync(join(dirTrazados, `${s.id}.json`), JSON.stringify(ficha));
    general.push({ id: s.id, nombre: s.nombre, zona: s.zona, puntos: resumen });
  }

  writeFileSync(resolve("data/trazados-general.json"), JSON.stringify(general));
  const puntosGeneral = general.reduce((n, g) => n + g.puntos.length, 0);
  console.log(
    `✓ ${general.length} trazados (${puntosOrig} puntos → ${puntosFicha} en fichas, ${puntosGeneral} en el mapa general)`,
  );
  if (sinTrazado > 0) process.exitCode = 1;
}
