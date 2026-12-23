import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Aprovação de conteúdo", description: "Aprovação de posts para agências", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
