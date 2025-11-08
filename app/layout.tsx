import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Three-Panel Film Portrait Collage",
  description: "B? ba ?nh gh?p phong c?ch ?i?n ?nh t?ng ?m b?o h?a th?p",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
