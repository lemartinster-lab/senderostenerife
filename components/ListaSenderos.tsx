"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  FILTROS_INICIALES,
  SENDEROS,
  ZONAS,
  filtrar,
  formatearKm,
  formatearTiempo,
  permisoDe,
  type Filtros,
} from "@/lib/senderos";

const MODALIDADES = ["Lineal", "Circular", "Derivación", "Variante", "Enlace"];

export default function ListaSenderos() {
  const [f, setF] = useState<Filtros>(FILTROS_INICIALES);
  const resultado = useMemo(() => filtrar(SENDEROS, f), [f]);
  const cambiar = <K extends keyof Filtros>(k: K, v: Filtros[K]) => setF((prev) => ({ ...prev, [k]: v }));
  const hayFiltros = JSON.stringify(f) !== JSON.stringify(FILTROS_INICIALES);

  return (
    <>
      <form className="filtros" onSubmit={(e) => e.preventDefault()} role="search">
        <label className="ancho">
          Buscar
          <input
            type="search"
            placeholder="Nombre, matrícula, municipio…"
            value={f.texto}
            onChange={(e) => cambiar("texto", e.target.value)}
          />
        </label>
        <label>
          Zona
          <select value={f.zona} onChange={(e) => cambiar("zona", e.target.value as Filtros["zona"])}>
            <option value="">Todas</option>
            {ZONAS.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </label>
        <label>
          Tipo
          <select value={f.modalidad} onChange={(e) => cambiar("modalidad", e.target.value)}>
            <option value="">Todos</option>
            {MODALIDADES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Distancia máx.
          <select value={f.maxKm} onChange={(e) => cambiar("maxKm", Number(e.target.value))}>
            <option value={0}>Sin límite</option>
            <option value={3}>3 km</option>
            <option value={6}>6 km</option>
            <option value={10}>10 km</option>
            <option value={15}>15 km</option>
          </select>
        </label>
        <label>
          Subida máx.
          <select value={f.maxDesnivel} onChange={(e) => cambiar("maxDesnivel", Number(e.target.value))}>
            <option value={0}>Sin límite</option>
            <option value={200}>200 m</option>
            <option value={500}>500 m</option>
            <option value={800}>800 m</option>
            <option value={1200}>1.200 m</option>
          </select>
        </label>
        <label className="ancho">
          Acceso
          <select value={f.permiso} onChange={(e) => cambiar("permiso", e.target.value as Filtros["permiso"])}>
            <option value="todos">Todos</option>
            <option value="libres">Solo sin permiso ni reserva</option>
            <option value="con-permiso">Solo con permiso o reserva</option>
          </select>
        </label>
      </form>

      <p className="recuento" aria-live="polite">
        <span>
          {resultado.length} {resultado.length === 1 ? "sendero" : "senderos"}
        </span>
        {hayFiltros && (
          <button type="button" onClick={() => setF(FILTROS_INICIALES)}>
            Quitar filtros
          </button>
        )}
      </p>

      <ul className="lista">
        {resultado.map((s) => (
          <li key={s.id}>
            <Link href={`/sendero/${s.id}`} className="tarjeta">
              <div className="etiquetas">
                <span className="etiqueta">{s.zona}</span>
                {s.matricula && <span className="etiqueta">{s.matricula}</span>}
                {permisoDe(s.id) && <span className="etiqueta permiso">Permiso / reserva</span>}
              </div>
              <h3>{s.nombre}</h3>
              <div className="meta">
                <span>{formatearKm(s.distanciaKm)}</span>
                <span>↑ {s.desnivelPositivo} m</span>
                <span>≈ {formatearTiempo(s.tiempoEstimadoMin)}</span>
                <span>{s.modalidad}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
