import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Senderos de Tenerife",
    short_name: "Senderos",
    description: "Consulta de la red de senderos de Tenerife",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f1ea",
    theme_color: "#2f6b3a",
    lang: "es",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
