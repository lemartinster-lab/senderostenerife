/**
 * Genera data/senderos.json a partir del CSV de itinerarios del Cabildo.
 *
 * Uso: npm run datos            (lee raw/itinerarios.csv)
 *      tsx scripts/build-data.ts ruta/al/itinerarios.csv
 *
 * Fuente: https://datos.tenerife.es — "Itinerarios de la isla de Tenerife",
 * Cabildo Insular de Tenerife, licencia CC BY 4.0. Se actualiza mensualmente.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { transformarCsv } from "../lib/transformar";
import { PERMISOS } from "../data/permisos";

const entrada = resolve(process.argv[2] ?? "raw/itinerarios.csv");
const salida = resolve("data/senderos.json");

const senderos = transformarCsv(readFileSync(entrada, "utf-8")).sort((a, b) =>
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

const porZona = senderos.reduce<Record<string, number>>((acc, s) => {
  acc[s.zona] = (acc[s.zona] ?? 0) + 1;
  return acc;
}, {});
console.log(`✓ ${senderos.length} senderos → ${salida}`);
console.log(porZona);
