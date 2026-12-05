import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TENERIFE_ON } from "@/data/permisos";
import Mapa from "@/components/Mapa";
import { leerTrazado } from "@/lib/trazados";
import {
  SENDEROS,
  buscarPorId,
  esAltaMontana,
  formatearKm,
  formatearTiempo,
  permisoDe,
} from "@/lib/senderos";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return SENDEROS.map((s) => ({ id: s.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = buscarPorId((await params).id);
  return { title: s ? `${s.nombre} · Senderos de Tenerife` : "Sendero no encontrado" };
}

export default async function FichaSendero({ params }: Props) {
  const s = buscarPorId((await params).id);
  if (!s) notFound();

  const permiso = permisoDe(s.id);
  const altaMontana = esAltaMontana(s.id);
  const mismoInicioFin = s.inicio && s.inicio === s.fin;
  const trazado = leerTrazado(s.id);
  const inicio = trazado?.[0];
  const comoLlegar = inicio
    ? `https://www.google.com/maps/dir/?api=1&destination=${inicio[0]},${inicio[1]}`
    : undefined;

  return (
    <>
      <Link href="/" className="volver">
        ← Todos los senderos
      </Link>

      <div className="etiquetas">
        <span className="etiqueta">{s.zona}</span>
        {s.matricula && <span className="etiqueta">{s.matricula}</span>}
        <span className="etiqueta">{s.modalidad}</span>
      </div>
      <h1>{s.nombre}</h1>

      <div className="cifras">
        <div className="cifra">
          <strong>{formatearKm(s.distanciaKm)}</strong>
          <span>distancia</span>
        </div>
        <div className="cifra">
          <strong>≈ {formatearTiempo(s.tiempoEstimadoMin)}</strong>
          <span>tiempo estimado</span>
        </div>
        <div className="cifra">
          <strong>↑ {s.desnivelPositivo} m</strong>
          <span>↓ {s.desnivelNegativo} m</span>
        </div>
      </div>

      {trazado && (
        <>
          <Mapa puntos={trazado} nombre={s.nombre} circular={s.modalidad === "Circular"} />
          <div className="acciones">
            {comoLlegar && (
              <a className="boton" href={comoLlegar} target="_blank" rel="noopener noreferrer">
                🚗 Cómo llegar al inicio
              </a>
            )}
            <a className="boton secundario" href={`/sendero/${s.id}/gpx`} download={`${s.id}.gpx`}>
              ⬇ Descargar GPX
            </a>
          </div>
        </>
      )}

      {permiso && (
        <div className="aviso" role="note">
          <strong>{permiso.tipo === "permiso" ? "Requiere permiso" : "Requiere reserva"}</strong>
          <p style={{ margin: "4px 0" }}>{permiso.descripcion}</p>
          <a className="boton" href={permiso.enlace} target="_blank" rel="noopener noreferrer">
            Tramitar en la web oficial
          </a>
        </div>
      )}

      {altaMontana && (
        <div className="aviso" role="note">
          <strong>Alta montaña</strong>
          <p style={{ margin: "4px 0 0" }}>
            En invierno suele restringirse por hielo o nieve. Consulta su estado actual antes de ir.
          </p>
        </div>
      )}

      <h2>Datos del recorrido</h2>
      <dl className="detalle">
        {mismoInicioFin ? (
          <>
            <dt>Inicio y fin</dt>
            <dd>{s.inicio}</dd>
          </>
        ) : (
          <>
            {s.inicio && (
              <>
                <dt>Inicio</dt>
                <dd>{s.inicio}</dd>
              </>
            )}
            {s.fin && (
              <>
                <dt>Fin</dt>
                <dd>{s.fin}</dd>
              </>
            )}
          </>
        )}
        <dt>Altitud</dt>
        <dd>
          {s.alturaMin} – {s.alturaMax} m
        </dd>
        {s.municipios.length > 0 && (
          <>
            <dt>Municipios</dt>
            <dd>{s.municipios.join(", ")}</dd>
          </>
        )}
        {s.espaciosNaturales.length > 0 && (
          <>
            <dt>Espacios naturales</dt>
            <dd>{s.espaciosNaturales.join(" · ")}</dd>
          </>
        )}
      </dl>

      <div className="aviso" role="note" style={{ marginTop: 24 }}>
        <strong>Antes de salir</strong>
        <p style={{ margin: "4px 0" }}>
          Los senderos pueden cerrarse por desprendimientos, temporales o incendios. Esta app no conoce el estado
          en tiempo real.
        </p>
        <a className="boton" href={TENERIFE_ON} target="_blank" rel="noopener noreferrer">
          Ver estado en Tenerife ON
        </a>
      </div>

      <p className="pie">
        Tiempo calculado a 4 km/h más el desnivel; es orientativo. El trazado está simplificado (precisión ≈ 10 m):
        úsalo como guía y sigue siempre la señalización. Datos: Cabildo Insular de Tenerife (CC BY 4.0).
      </p>
    </>
  );
}
