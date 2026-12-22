"use client";

import { useEffect, useRef } from "react";

// Hace que un bloque (o cada hijo, con `grupo`) entre al llegar a él bajando por la página. Ocurre una sola vez.
// El contenido nace visible: solo se esconde lo que está más abajo de la pantalla, así nada depende de JavaScript para verse.
export default function Revelar({ as: Tag = "div", grupo = false, paso = 60, alEntrar, children, ...resto }) {
  const ref = useRef(null);
  const avisar = useRef(alEntrar);

  useEffect(() => {
    avisar.current = alEntrar;
  });

  useEffect(() => {
    const el = ref.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pendientes = (grupo ? [...el.children] : [el]).filter((x) => x.dataset.estado !== "visto");

    const mirilla = new IntersectionObserver(
      (entradas) => {
        let turno = 0;
        for (const { target, isIntersecting, boundingClientRect } of entradas) {
          if (!target.dataset.estado) {
            // Primera medida: lo que ya se ve (o quedó arriba) no se toca.
            target.dataset.estado = boundingClientRect.top < window.innerHeight ? "visto" : "espera";
            if (target.dataset.estado === "visto") mirilla.unobserve(target);
          } else if (isIntersecting || boundingClientRect.top < 0) {
            const espera = Math.min(turno++, 8) * paso;
            target.style.setProperty("--d", `${espera}ms`);
            target.dataset.estado = "entra";
            mirilla.unobserve(target);
            avisar.current?.(target, espera);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    pendientes.forEach((x) => mirilla.observe(x));

    return () => {
      mirilla.disconnect();
      // Next guarda la página oculta al navegar: al volver, lo que ya entró no se repite.
      pendientes.forEach((x) => x.dataset.estado === "entra" && (x.dataset.estado = "visto"));
    };
  }, [grupo, paso]);

  return (
    <Tag ref={ref} {...resto}>
      {children}
    </Tag>
  );
}
