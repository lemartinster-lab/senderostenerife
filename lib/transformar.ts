import { csvAObjetos } from "./csv";
import type { Sendero, Zona } from "./tipos";

/** Pasa a número sin redondeos raros; vacío o inválido → 0. */
function num(v: string | undefined): number {
  const n = Number((v ?? "").trim());
  return Number.isFinite(n) ? n : 0;
}

/**
 * Divide una lista separada por "|". El CSV del Cabildo tiene nombres que
 * contienen "|" seguido de espacio ("Paisaje Protegido Campeches| Tigaiga y Ruiz"):
 * un fragmento que empieza por espacio se une al anterior con ", ".
 */
export function dividirLista(v: string): string[] {
  const out: string[] = [];
  for (const trozo of v.split("|")) {
    if (trozo.startsWith(" ") && out.length > 0) {
      out[out.length - 1] += "," + trozo;
    } else if (trozo.trim() !== "") {
      out.push(trozo.trim());
    }
  }
  return out;
}

export function normalizarId(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const REGLAS_ZONA: [RegExp, Zona][] = [
  [/teide/i, "Teide"],
  [/anaga|pijaral|ijuana/i, "Anaga"],
  [/teno/i, "Teno"],
  [/infierno/i, "Barranco del Infierno"],
  [/malpa[ií]s de g[uü][ií]mar/i, "Malpaís de Güímar"],
  [/chinyero/i, "Chinyero"],
  [/lagunetas/i, "Las Lagunetas"],
  [/corona forestal/i, "Corona Forestal"],
];

/** Asigna una zona a partir de los espacios naturales, por orden de prioridad. */
export function zonaDe(espacios: string[], nombre = ""): Zona {
  const texto = espacios.join(" ");
  for (const [re, zona] of REGLAS_ZONA) if (re.test(texto)) return zona;
  if (/masca/i.test(nombre)) return "Teno";
  return "Otras";
}

/**
 * Tiempo orientativo: 4 km/h en llano + 1 h por cada 400 m de subida
 * + 1 h por cada 800 m de bajada. Redondeado a 5 minutos.
 */
export function estimarTiempoMin(km: number, subida: number, bajada: number): number {
  const horas = km / 4 + subida / 400 + bajada / 800;
  return Math.max(5, Math.round((horas * 60) / 5) * 5);
}

export function transformarCsv(texto: string): Sendero[] {
  const filas = csvAObjetos(texto).filter((f) => f.itinerario_clase === "Sendero");
  const usados = new Set<string>();

  return filas.map((f) => {
    const matricula = f.itinerario_matricula ?? "";
    const nombre = f.itinerario_nombre ?? "";
    let id = normalizarId(matricula || nombre);
    if (usados.has(id)) id = normalizarId(`${matricula} ${nombre}`);
    let n = 2;
    const base = id;
    while (usados.has(id)) id = `${base}-${n++}`;
    usados.add(id);

    const espacios = dividirLista(f.espacios_naturales ?? "");
    const distanciaKm = Math.round(num(f.itinerario_distancia) / 10) / 100;
    const subida = Math.round(num(f.itinerario_desnivel_positivo));
    const bajada = Math.round(num(f.itinerario_desnivel_negativo));

    return {
      id,
      matricula,
      nombre,
      modalidad: f.itinerario_modalidad ?? "",
      inicio: (f.itinerario_inicio ?? "").replace(/\s+/g, " ").trim(),
      fin: (f.itinerario_fin ?? "").replace(/\s+/g, " ").trim(),
      distanciaKm,
      alturaMin: Math.round(num(f.itinerario_altura_minima)),
      alturaMax: Math.round(num(f.itinerario_altura_maxima)),
      desnivelPositivo: subida,
      desnivelNegativo: bajada,
      municipios: dividirLista(f.municipios_nombres ?? ""),
      espaciosNaturales: espacios,
      zona: zonaDe(espacios, nombre),
      tiempoEstimadoMin: estimarTiempoMin(distanciaKm, subida, bajada),
    };
  });
}
