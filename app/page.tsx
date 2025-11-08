"use client";

import dynamic from "next/dynamic";

const CollageCanvas = dynamic(() => import("../components/CollageCanvas"), { ssr: false });

export default function Page() {
  return (
    <main className="container">
      <header className="header">
        <h1>B? Ba ?nh Gh?p Phong C?ch ?i?n ?nh</h1>
        <p>T? l? t?ng th? 9:16 ? T?ng ?m v?ng, b?o h?a th?p, h?t phim v? vignette.</p>
      </header>
      <section className="canvasSection">
        <CollageCanvas />
      </section>
      <footer className="footer">
        <p>? {new Date().getFullYear()} Collage Generator</p>
      </footer>
    </main>
  );
}
