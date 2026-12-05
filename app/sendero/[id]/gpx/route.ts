import { SENDEROS, buscarPorId } from "@/lib/senderos";
import { leerTrazado } from "@/lib/trazados";
import { generarGpx } from "@/lib/gpx";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SENDEROS.map((s) => ({ id: s.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = buscarPorId(id);
  const puntos = s ? leerTrazado(id) : null;
  if (!s || !puntos) return new Response("Sendero no encontrado", { status: 404 });

  const nombre = s.matricula ? `${s.matricula} ${s.nombre}` : s.nombre;
  const gpx = generarGpx(nombre, puntos, "Trazado aproximado. Datos: Cabildo de Tenerife (CC BY 4.0).");
  return new Response(gpx, {
    headers: {
      "Content-Type": "application/gpx+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="${id}.gpx"`,
    },
  });
}
