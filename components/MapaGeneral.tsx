"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { TrazadoGeneral } from "@/lib/trazados";
import { anadirCapasBase, CENTRO_TENERIFE } from "@/lib/capas";

const COLOR_ZONA: Record<string, string> = {
  Anaga: "#1b7f3b",
  Teide: "#c2410c",
  Teno: "#7c3aed",
  "Corona Forestal": "#0e7490",
  "Las Lagunetas": "#2563eb",
  Chinyero: "#a16207",
  "Malpaís de Güímar": "#be185d",
  "Barranco del Infierno": "#b91c1c",
  Otras: "#475569",
};

function escaparHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Todos los senderos sobre el mapa; al tocar uno se abre su ficha. */
export default function MapaGeneral({ trazados, permisos }: { trazados: TrazadoGeneral[]; permisos: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    let mapa: import("leaflet").Map | undefined;
    let cancelado = false;
    const conPermiso = new Set(permisos);

    import("leaflet").then((L) => {
      if (cancelado || !ref.current) return;
      mapa = L.map(ref.current, { preferCanvas: true, zoomSnap: 0.25 }).setView(CENTRO_TENERIFE, 10);
      anadirCapasBase(L, mapa);
      const limites = L.latLngBounds(trazados.flatMap((t) => t.puntos));
      if (limites.isValid()) mapa.fitBounds(limites, { padding: [8, 8] });

      for (const t of trazados) {
        const color = COLOR_ZONA[t.zona] ?? COLOR_ZONA.Otras;
        // Línea invisible más gruesa para que sea fácil tocarla con el dedo
        const zonaToque = L.polyline(t.puntos, { color, weight: 16, opacity: 0 }).addTo(mapa);
        const linea = L.polyline(t.puntos, {
          color,
          weight: 3.5,
          dashArray: conPermiso.has(t.id) ? "6 6" : undefined,
        }).addTo(mapa);
        const etiqueta = `<strong>${escaparHtml(t.nombre)}</strong><br><a href="/sendero/${t.id}">Ver ficha →</a>`;
        for (const capa of [zonaToque, linea]) {
          capa.bindPopup(etiqueta);
          capa.on("popupopen", () => linea.setStyle({ weight: 6 }));
          capa.on("popupclose", () => linea.setStyle({ weight: 3.5 }));
        }
      }

      // Navegación interna sin recargar al pulsar "Ver ficha"
      mapa.on("popupopen", (e) => {
        const a = e.popup.getElement()?.querySelector("a");
        a?.addEventListener("click", (ev) => {
          ev.preventDefault();
          router.push(a.getAttribute("href")!);
        });
      });
    });

    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, [trazados, permisos, router]);

  return (
    <>
      <div ref={ref} className="mapa mapa-general" role="region" aria-label="Mapa de todos los senderos" />
      <ul className="leyenda">
        {Object.entries(COLOR_ZONA).map(([zona, color]) => (
          <li key={zona}>
            <span style={{ background: color }} />
            {zona}
          </li>
        ))}
        <li>
          <span className="discontinua" />
          Con permiso o reserva
        </li>
      </ul>
    </>
  );
}
