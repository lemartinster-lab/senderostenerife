import ListaSenderos from "@/components/ListaSenderos";
import { FECHA_DATOS, SENDEROS } from "@/lib/senderos";

export default function Inicio() {
  return (
    <>
      <h1>Senderos de Tenerife</h1>
      <p className="subtitulo">{SENDEROS.length} senderos señalizados de la red del Cabildo</p>

      <ListaSenderos />

      <p className="pie">
        Datos: Cabildo Insular de Tenerife, <a href="https://datos.tenerife.es">datos.tenerife.es</a> (licencia
        CC BY 4.0), descargados el {new Date(FECHA_DATOS).toLocaleDateString("es-ES")}. Tiempos estimados, no
        oficiales. Antes de salir, comprueba el estado de los senderos en{" "}
        <a href="https://www.tenerifeon.es/">Tenerife ON</a>.
      </p>
    </>
  );
}
