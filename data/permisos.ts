import type { InfoPermiso } from "../lib/tipos";

/**
 * Senderos con acceso regulado. Tabla mantenida a mano (diciembre 2026).
 * La normativa cambia: la app solo avisa y enlaza a la fuente oficial,
 * nunca afirma que un sendero esté abierto.
 *
 * Clave: id del sendero en data/senderos.json.
 */
export const TENERIFE_ON = "https://www.tenerifeon.es/";
export const RESERVAS_PARQUES_NACIONALES = "https://www.reservasparquesnacionales.es/";

const reservaTeide = (nombre: string): InfoPermiso => ({
  tipo: "reserva",
  descripcion: `${nombre}: reserva previa obligatoria en Tenerife ON.`,
  enlace: TENERIFE_ON,
  altaMontana: true,
});

export const PERMISOS: Record<string, InfoPermiso> = {
  "pnt-07": reservaTeide("Montaña Blanca – La Rambleta"),
  "pnt-09": reservaTeide("Teide – Pico Viejo – Narices del Teide"),
  "pnt-23": reservaTeide("Los Regatones Negros"),
  "pnt-28": reservaTeide("Chafarí"),
  "pnt-10": {
    tipo: "permiso",
    descripcion:
      "Telesforo Bravo (acceso al pico): permiso obligatorio de la Central de Reservas de Parques Nacionales. El billete del teleférico no lo incluye.",
    enlace: RESERVAS_PARQUES_NACIONALES,
    altaMontana: true,
  },
  "barranco-de-masca": {
    tipo: "reserva",
    descripcion: "Barranco de Masca: reserva nominal obligatoria y aforo limitado.",
    enlace: TENERIFE_ON,
  },
  "barranco-del-infierno": {
    tipo: "reserva",
    descripcion: "Barranco del Infierno: reserva nominal obligatoria y aforo limitado.",
    enlace: TENERIFE_ON,
  },
};

/** Senderos de alta montaña sin permiso pero que suelen restringirse en invierno. */
export const ALTA_MONTANA_SIN_PERMISO = new Set(["pnt-11", "pnt-12"]);
