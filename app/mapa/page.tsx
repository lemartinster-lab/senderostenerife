import Link from "next/link";
import type { Metadata } from "next";
import MapaGeneral from "@/components/MapaGeneral";
import { leerTrazadosGenerales } from "@/lib/trazados";
import { PERMISOS } from "@/data/permisos";

export const metadata: Metadata = { title: "Mapa · Senderos de Tenerife" };

export default function PaginaMapa() {
  const trazados = leerTrazadosGenerales();
  return (
    <>
      <Link href="/" className="volver">
        ← Listado
      </Link>
      <h1>Mapa de senderos</h1>
      <p className="subtitulo">Toca un sendero para ver su nombre y abrir la ficha.</p>
      <MapaGeneral trazados={trazados} permisos={Object.keys(PERMISOS)} />
    </>
  );
}
