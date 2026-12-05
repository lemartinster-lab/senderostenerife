export type Zona =
  | "Anaga"
  | "Teide"
  | "Teno"
  | "Corona Forestal"
  | "Las Lagunetas"
  | "Chinyero"
  | "Malpaís de Güímar"
  | "Barranco del Infierno"
  | "Otras";

export type Modalidad = "Lineal" | "Circular" | "Derivación" | "Enlace" | "Variante";

export interface Sendero {
  /** Identificador estable para la URL (derivado de matrícula o nombre). */
  id: string;
  /** Matrícula oficial (PR-TF 11, PNT-07…). Vacía en algunos senderos. */
  matricula: string;
  nombre: string;
  modalidad: Modalidad | string;
  inicio: string;
  fin: string;
  /** Distancia en kilómetros (el CSV la da en metros). */
  distanciaKm: number;
  alturaMin: number;
  alturaMax: number;
  desnivelPositivo: number;
  desnivelNegativo: number;
  municipios: string[];
  espaciosNaturales: string[];
  zona: Zona;
  /** Estimación orientativa en minutos (no oficial). */
  tiempoEstimadoMin: number;
}

export type TipoPermiso = "reserva" | "permiso";

export interface InfoPermiso {
  tipo: TipoPermiso;
  descripcion: string;
  enlace: string;
  /** Sendero de alta montaña: puede cerrarse por hielo o nieve. */
  altaMontana?: boolean;
}
