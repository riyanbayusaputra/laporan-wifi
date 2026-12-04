import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laporan Aktivasi WiFi",
  description: "Laporan bulanan aktivasi pemasangan WiFi per site",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}