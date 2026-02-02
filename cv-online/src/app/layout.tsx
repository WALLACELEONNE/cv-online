import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wallace Cardoso | Analista de TI",
  description: "Portfólio e Currículo de Wallace Cardoso, Analista de Tecnologia da Informação especializado em SAP e Automação.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
