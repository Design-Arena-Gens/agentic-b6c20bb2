"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawCollage } from "../utils/draw";

export default function CollageCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(false);

  const render = useCallback(async () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const parent = canvas.parentElement as HTMLElement | null;
    if (!parent) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const widthCss = parent.clientWidth;
    const heightCss = Math.round(widthCss * (16 / 9));

    canvas.width = Math.floor(widthCss * dpr);
    canvas.height = Math.floor(heightCss * dpr);
    canvas.style.width = widthCss + "px";
    canvas.style.height = heightCss + "px";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    setRendering(true);
    await drawCollage(ctx, canvas.width, canvas.height, { grain: 0.12, vignette: 0.6 });
    setRendering(false);
  }, []);

  useEffect(() => {
    render();
    const onResize = () => render();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [render]);

  const download = async (scale: number = 1) => {
    if (!canvasRef.current) return;

    const targetW = Math.floor(4320 * (9 / 16)); // 4320x7680 (portrait 8K)
    const width = Math.floor(targetW * scale);
    const height = Math.floor(4320 * scale);

    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const ctx = off.getContext("2d");
    if (!ctx) return;

    setRendering(true);
    await drawCollage(ctx, width, height, { grain: 0.10, vignette: 0.65 });
    setRendering(false);

    off.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `collage-film-portrait-${width}x${height}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  return (
    <div className="canvasWrap">
      <canvas ref={canvasRef} aria-label="Film-style portrait three-panel collage" />
      <div className="tools" style={{ padding: 8 }}>
        <button className="button" onClick={() => render()} disabled={rendering}>
          {rendering ? "?ang k?t xu?t?" : "K?t xu?t l?i"}
        </button>
        <button className="button" onClick={() => download(1)} disabled={rendering}>
          T?i ?nh (8K)
        </button>
        <span className="note">?nh s? xu?t ? 4320?7680 PNG.</span>
      </div>
    </div>
  );
}
