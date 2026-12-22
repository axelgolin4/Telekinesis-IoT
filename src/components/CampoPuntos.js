"use client";

import { useEffect, useRef } from "react";

const PASO = 26;

// Retícula que se mueve sin que nadie la toque: los puntos se acercan al cursor (o a una onda lenta, si no hay cursor).
export default function CampoPuntos() {
  const ref = useRef(null);

  useEffect(() => {
    const lienzo = ref.current;
    const caja = lienzo.parentElement;
    const g = lienzo.getContext("2d");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let cuadro = 0;
    let visible = false;
    const iman = { x: 0, y: 0, fuerza: 0, meta: 0, mx: 0, my: 0 };

    function dibujar(ms) {
      cuadro = 0;
      const t = ms / 1000;
      iman.fuerza += (iman.meta - iman.fuerza) * 0.09;
      iman.x += (iman.mx - iman.x) * 0.16;
      iman.y += (iman.my - iman.y) * 0.16;
      const olaX = quieto ? w * 0.72 : w * (0.5 + 0.46 * Math.sin(t * 0.32));
      const olaY = quieto ? h * 0.5 : h * (0.5 + 0.34 * Math.cos(t * 0.47));
      const cx = olaX + (iman.x - olaX) * iman.fuerza;
      const cy = olaY + (iman.y - olaY) * iman.fuerza;
      g.clearRect(0, 0, w, h);
      for (let y = PASO / 2; y < h; y += PASO)
        for (let x = PASO / 2; x < w; x += PASO) {
          const dx = cx - x;
          const dy = cy - y;
          const d = Math.hypot(dx, dy);
          const k = Math.max(0, 1 - d / 190);
          const a = k * k * (3 - 2 * k);
          const tira = d ? (a * 15) / d : 0;
          g.globalAlpha = 0.13 + a * 0.87;
          g.fillStyle = a > 0.04 ? "#21c7d9" : "#ffffff";
          g.beginPath();
          g.arc(x + dx * tira, y + dy * tira, 1.1 + a * 2.1, 0, 7);
          g.fill();
        }
      if (visible && !quieto && !document.hidden) pedir();
    }
    const pedir = () => (cuadro ||= requestAnimationFrame(dibujar));

    const medidor = new ResizeObserver(() => {
      const r = Math.min(devicePixelRatio || 1, 2);
      w = caja.clientWidth;
      h = caja.clientHeight;
      lienzo.width = w * r;
      lienzo.height = h * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      pedir();
    });
    medidor.observe(caja);
    const mirilla = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) pedir();
    });
    mirilla.observe(caja);

    const mover = (e) => {
      if (e.pointerType !== "mouse" || quieto) return;
      const r = caja.getBoundingClientRect();
      iman.mx = e.clientX - r.left;
      iman.my = e.clientY - r.top;
      iman.meta = 1;
    };
    const salir = () => (iman.meta = 0);
    const volver = () => visible && pedir();
    caja.addEventListener("pointermove", mover);
    caja.addEventListener("pointerleave", salir);
    document.addEventListener("visibilitychange", volver);
    return () => {
      cancelAnimationFrame(cuadro);
      medidor.disconnect();
      mirilla.disconnect();
      caja.removeEventListener("pointermove", mover);
      caja.removeEventListener("pointerleave", salir);
      document.removeEventListener("visibilitychange", volver);
    };
  }, []);

  return <canvas ref={ref} className="campo-puntos absolute inset-0 -z-10 h-full w-full" aria-hidden="true" />;
}
