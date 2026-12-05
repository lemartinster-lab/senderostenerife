import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { LatLon } from "./simplificar";

/** Solo para el servidor (build): lee el trazado detallado de un sendero. */
export function leerTrazado(id: string): LatLon[] | null {
  const ruta = join(process.cwd(), "data", "trazados", `${id}.json`);
  if (!existsSync(ruta)) return null;
  return JSON.parse(readFileSync(ruta, "utf-8")) as LatLon[];
}

export interface TrazadoGeneral {
  id: string;
  nombre: string;
  zona: string;
  puntos: LatLon[];
}

/** Solo para el servidor (build): trazados muy simplificados de todos los senderos. */
export function leerTrazadosGenerales(): TrazadoGeneral[] {
  const ruta = join(process.cwd(), "data", "trazados-general.json");
  if (!existsSync(ruta)) return [];
  return JSON.parse(readFileSync(ruta, "utf-8")) as TrazadoGeneral[];
}
