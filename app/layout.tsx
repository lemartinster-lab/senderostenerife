import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Senderos de Tenerife",
  description: "Consulta personal de la red de senderos de Tenerife (datos abiertos del Cabildo).",
  appleWebApp: { capable: true, title: "Senderos", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#151a16" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <main className="contenedor">{children}</main>
      </body>
    </html>
  );
}
