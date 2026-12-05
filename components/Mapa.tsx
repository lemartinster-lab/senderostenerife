"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { LatLon } from "@/lib/simplificar";
import { anadirCapasBase } from "@/lib/capas";

interface Props {
  puntos: LatLon[];
  nombre: string;
  circular?: boolean;
}

/** Mapa de un sendero: trazado, inicio (verde) y fin (rojo). */
export default function Mapa({ puntos, nombre, circular = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapa: import("leaflet").Map | undefined;
    let cancelado = false;

    import("leaflet").then((L) => {
      if (cancelado || !ref.current || puntos.length === 0) return;
      mapa = L.map(ref.current, { scrollWheelZoom: false, zoomSnap: 0.25 });
      anadirCapasBase(L, mapa);

      // Contorno blanco + línea para que se vea sobre cualquier fondo
      L.polyline(puntos, { color: "#ffffff", weight: 7, opacity: 0.9 }).addTo(mapa);
      const linea = L.polyline(puntos, { color: "#d1361f", weight: 4 }).addTo(mapa);

      const inicio = puntos[0];
      const fin = puntos[puntos.length - 1];
      L.circleMarker(inicio, { radius: 8, color: "#fff", weight: 2, fillColor: "#2f8f3e", fillOpacity: 1 })
        .bindTooltip(circular ? "Inicio y fin" : "Inicio")
        .addTo(mapa);
      if (!circular) {
        L.circleMarker(fin, { radius: 8, color: "#fff", weight: 2, fillColor: "#b3261e", fillOpacity: 1 })
          .bindTooltip("Fin")
          .addTo(mapa);
      }
      // Margen extra arriba para que los controles no tapen el trazado
      mapa.fitBounds(linea.getBounds(), { paddingTopLeft: [60, 70], paddingBottomRight: [60, 40] });
    });

    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, [puntos, circular]);

  return <div ref={ref} className="mapa" role="region" aria-label={`Mapa del sendero ${nombre}`} />;
}
