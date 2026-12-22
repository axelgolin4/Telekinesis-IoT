"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Activity, ArrowRight, ChevronDown, Droplet, Droplets, PawPrint, Sprout, Trash2, Wind, Zap } from "lucide-react";
import { instrumentos } from "./Instrumentos";

const iconos = {
  "smart-water": Droplets,
  "leak-detection": Droplet,
  "smart-irrigation": Sprout,
  "predictive-maintenance": Activity,
  "smart-energy": Zap,
  "smart-livestock": PawPrint,
  "smart-waste": Trash2,
  "air-quality": Wind,
};

const consulta = "(min-width: 1024px)";
const oir = (fn) => {
  const m = matchMedia(consulta);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

// Las ocho soluciones. En computadora: lista a la izquierda y una pantalla a la derecha que muestra la elegida.
// En celular la misma lista se abre como acordeón; se pueden dejar varias abiertas para que la página no brinque.
export default function Soluciones({ lista, pedir }) {
  const [elegida, setElegida] = useState(lista[0].id);
  const [abiertas, setAbiertas] = useState([lista[0].id]);
  const ancha = useSyncExternalStore(oir, () => matchMedia(consulta).matches, () => true);
  const caja = useRef(null);

  // Las ilustraciones se mueven solo mientras la sección está a la vista.
  useEffect(() => {
    const el = caja.current;
    const mirilla = new IntersectionObserver(([e]) => (el.dataset.corre = String(e.isIntersecting)), { rootMargin: "-15% 0px" });
    mirilla.observe(el);
    return () => mirilla.disconnect();
  }, []);

  function abrir(id) {
    setElegida(id);
    setAbiertas((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  }

  return (
    <ul ref={caja} className="soluciones relative mt-12 lg:min-h-[37rem]">
      {lista.map((s) => {
        const Icon = iconos[s.id];
        const Instrumento = instrumentos[s.id];
        const abierta = ancha ? elegida === s.id : abiertas.includes(s.id);
        return (
          <li key={s.id} className="border-t border-borde last:border-b lg:w-[38%]">
            <h3>
              <button
                type="button"
                id={`sol-${s.id}`}
                aria-expanded={abierta}
                aria-controls={`panel-${s.id}`}
                onClick={() => abrir(s.id)}
                className="solucion-fila group flex min-h-16 w-full items-center gap-4 py-3 text-left lg:min-h-[4.55rem]"
              >
                <Icon size={22} className="shrink-0" aria-hidden="true" />
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold leading-snug">{s.titulo}</span>
                  <span className="block text-sm text-texto-2">{s.nombre}</span>
                </span>
                <ArrowRight size={18} className="solucion-flecha hidden shrink-0 lg:block" aria-hidden="true" />
                <ChevronDown size={20} className="solucion-chevron shrink-0 lg:hidden" aria-hidden="true" />
              </button>
            </h3>
            <div id={`panel-${s.id}`} role="region" aria-labelledby={`sol-${s.id}`} className="solucion-panel" data-abierta={abierta}>
              <div className="solucion-dentro">
                <div className="pantalla">
                  <Instrumento />
                </div>
                <div className="flex flex-col gap-x-10 gap-y-3 pb-7 pt-5 lg:flex-row lg:items-start lg:justify-between lg:pb-0">
                  <p className="max-w-md text-[1.05rem] leading-relaxed text-texto">{s.texto}</p>
                  <a
                    href="#contacto"
                    onClick={() => window.dispatchEvent(new CustomEvent("telekinesis:solucion", { detail: s.nombre }))}
                    className="group/ir inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold text-enlace"
                  >
                    {pedir}
                    <ArrowRight size={18} className="transition-transform duration-200 ease-out group-hover/ir:translate-x-1" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
