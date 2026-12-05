import datos from "../data/senderos.json";
import { ALTA_MONTANA_SIN_PERMISO, PERMISOS } from "../data/permisos";
import type { InfoPermiso, Sendero, Zona } from "./tipos";

export const SENDEROS = datos.senderos as Sendero[];
export const FECHA_DATOS = datos.generado;

export const ZONAS: Zona[] = [
  "Anaga",
  "Teide",
  "Teno",
  "Corona Forestal",
  "Las Lagunetas",
  "Chinyero",
  "Malpaís de Güímar",
  "Barranco del Infierno",
  "Otras",
];

export type FiltroPermiso = "todos" | "libres" | "con-permiso";

export interface Filtros {
  texto: string;
  zona: Zona | "";
  modalidad: string;
  /** Distancia máxima en km (0 = sin límite). */
  maxKm: number;
  /** Desnivel positivo máximo en m (0 = sin límite). */
  maxDesnivel: number;
  permiso: FiltroPermiso;
}

export const FILTROS_INICIALES: Filtros = {
  texto: "",
  zona: "",
  modalidad: "",
  maxKm: 0,
  maxDesnivel: 0,
  permiso: "todos",
};

export function permisoDe(id: string): InfoPermiso | undefined {
  return PERMISOS[id];
}

export function esAltaMontana(id: string): boolean {
  return Boolean(PERMISOS[id]?.altaMontana) || ALTA_MONTANA_SIN_PERMISO.has(id);
}

function sinAcentos(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function filtrar(lista: Sendero[], f: Filtros): Sendero[] {
  const q = sinAcentos(f.texto.trim());
  return lista.filter((s) => {
    if (f.zona && s.zona !== f.zona) return false;
    if (f.modalidad && s.modalidad !== f.modalidad) return false;
    if (f.maxKm > 0 && s.distanciaKm > f.maxKm) return false;
    if (f.maxDesnivel > 0 && s.desnivelPositivo > f.maxDesnivel) return false;
    const conPermiso = Boolean(PERMISOS[s.id]);
    if (f.permiso === "libres" && conPermiso) return false;
    if (f.permiso === "con-permiso" && !conPermiso) return false;
    if (q) {
      const pajar = sinAcentos(
        [s.nombre, s.matricula, s.inicio, s.fin, ...s.municipios, ...s.espaciosNaturales].join(" "),
      );
      if (!pajar.includes(q)) return false;
    }
    return true;
  });
}

export function buscarPorId(id: string): Sendero | undefined {
  return SENDEROS.find((s) => s.id === id);
}

export function formatearTiempo(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function formatearKm(km: number): string {
  return `${km.toLocaleString("es-ES", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
}
