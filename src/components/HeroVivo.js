"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Radio, Rotate3d, TriangleAlert } from "lucide-react";
import { crearSimulacion, INICIO } from "./maqueta/simulacion";

const enReposo = (fn) =>
  window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 2500 }) : window.setTimeout(fn, 600);
const cancelarReposo = (id) => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));

const iconosTono = { ok: CheckCircle2, orden: Radio, alerta: TriangleAlert };

// Inicio: una maqueta 3D de una operación y el panel que la mueve a distancia.
// La librería 3D se descarga aparte, con la página ya cargada; mientras tanto (o sin WebGL) se ve la misma maqueta dibujada.
export default function HeroVivo({ lang, textos }) {
  const { alt, ayuda, estaciones, panel } = textos;
  const [v, setV] = useState(INICIO);
  const [tocado, setTocado] = useState(false);
  const marco = useRef(null);
  const pista = useRef(null);
  const rotulos = useRef({});
  const maqueta = useRef(null);
  const sim = useRef(null);
  const yaUso = useRef(false);

  useEffect(() => {
    sim.current = crearSimulacion(setV, () => maqueta.current);
    return () => sim.current.parar();
  }, []);

  useEffect(() => {
    const caja = marco.current;
    if (navigator.connection?.saveData) return;
    const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let viva = true;
    let reposo = 0;
    let muestra = 0;
    let lienzo = null;

    async function montar() {
      const { crearMaqueta } = await import("./maqueta/maqueta");
      if (!viva) return;
      lienzo = document.createElement("canvas");
      lienzo.className = "maqueta-lienzo";
      lienzo.setAttribute("aria-hidden", "true");
      caja.append(lienzo);
      let api;
      try {
        api = await crearMaqueta(lienzo, {
          ligero: matchMedia("(pointer: coarse)").matches,
          reducido,
          alPintar(puntos) {
            for (const id in puntos) {
              const el = rotulos.current[id];
              if (el) el.style.transform = `translate(${puntos[id].x.toFixed(1)}px, ${puntos[id].y.toFixed(1)}px) translate(-50%, -100%)`;
            }
          },
          alSenalar(id) {
            for (const k in rotulos.current) rotulos.current[k]?.setAttribute("data-activo", String(k === id));
          },
          alUsar() {
            yaUso.current = true;
            pista.current?.setAttribute("data-visible", "false");
          },
        });
      } catch {
        // Sin WebGL se queda la imagen; el panel sigue funcionando.
        lienzo.remove();
        return;
      }
      if (!viva) return api.destruir();
      maqueta.current = api;
      if (process.env.NODE_ENV === "development") lienzo.api = api;
      lienzo.addEventListener("webglcontextlost", () => caja.removeAttribute("data-lista"));
      requestAnimationFrame(() => {
        caja.dataset.lista = "true";
        pista.current?.setAttribute("data-visible", "true");
        api.saludar();
        // Una demostración, una sola vez, para que se entienda que el panel mueve la maqueta.
        if (!reducido) muestra = setTimeout(() => yaUso.current || sim.current?.riego(), 2200);
      });
    }

    const mirilla = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      mirilla.disconnect();
      const alCargar = () => (reposo = enReposo(montar));
      if (document.readyState === "complete") alCargar();
      else window.addEventListener("load", alCargar, { once: true });
    });
    mirilla.observe(caja);

    return () => {
      viva = false;
      mirilla.disconnect();
      cancelarReposo(reposo);
      clearTimeout(muestra);
      maqueta.current?.destruir();
      maqueta.current = null;
      lienzo?.remove();
      delete caja.dataset.lista;
    };
  }, []);

  const numero = (x, decimales = 0) =>
    x.toLocaleString(lang === "es" ? "es-GT" : "en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  const lecturas = { riego: `${numero(v.humedad)}${lang === "es" ? " " : ""}%`, tuberia: `${numero(v.caudal)} L/min`, motor: `${numero(v.vibracion, 1)} mm/s` };
  const enAlerta = { fuga: v.caudal > 20, motor: v.vibracion > 5 };
  const canales = [
    { id: "riego", valor: lecturas.riego },
    { id: "fuga", valor: lecturas.tuberia },
    { id: "motor", valor: lecturas.motor },
  ];
  const Tono = iconosTono[v.aviso.tono];

  function accionar(id) {
    yaUso.current = true;
    setTocado(true);
    pista.current?.setAttribute("data-visible", "false");
    sim.current[id]();
  }

  return (
    <div className="relative">
      <div ref={marco} className="maqueta relative -mx-4 aspect-[7/5] sm:mx-0 lg:-mr-12 xl:-mr-20">
        <Image
          src="/maqueta/maqueta.webp"
          alt={alt}
          width={1540}
          height={1100}
          sizes="(min-width: 1024px) 60vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="maqueta-portada absolute inset-0 h-full w-full object-contain"
        />
        <div className="maqueta-rotulos" aria-hidden="true">
          {Object.entries(estaciones).map(([id, { nombre, lectura, oculto }]) => (
            <span key={id} ref={(el) => void (rotulos.current[id] = el)} className="rotulo" data-oculto={oculto ? "true" : undefined}>
              <span className="rotulo-caja">
                {nombre}
                <b>{lecturas[id] ?? lectura}</b>
              </span>
            </span>
          ))}
        </div>
        <span ref={pista} className="maqueta-pista" data-visible="false" aria-hidden="true">
          <Rotate3d size={15} /> {ayuda}
        </span>
      </div>

      <section aria-label={panel.titulo} className="panel relative rounded-3xl p-5 sm:p-6 lg:-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="font-display text-lg font-semibold">{panel.titulo}</h2>
          <span className="rounded-full bg-cyan/15 px-2.5 py-1 text-xs font-medium text-cyan">{panel.ejemplo}</span>
        </div>
        <ul className="mt-4 divide-y divide-white/10 sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {canales.map(({ id, valor }) => (
            <li key={id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-3 sm:block sm:px-5 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <p className="text-sm text-[#b9c6d8]">
                {panel.canales[id].etiqueta}
                <span className="sr-only"> ({panel.ejemplo})</span>
              </p>
              <p className={`text-xl font-semibold tabular-nums transition-colors duration-300 sm:mt-1 sm:text-2xl ${enAlerta[id] ? "text-ambar" : "text-white"}`}>
                {valor}
              </p>
              <button
                type="button"
                onClick={() => accionar(id)}
                aria-disabled={Boolean(v.en[id])}
                className="mando col-start-2 row-span-2 row-start-1 sm:mt-3 sm:w-full"
              >
                {v.en[id] ? panel.canales[id].ocupado : panel.canales[id].accion}
              </button>
            </li>
          ))}
        </ul>
        <p
          className="mt-4 flex min-h-11 items-center gap-2.5 rounded-xl bg-black/20 px-4 py-2.5 text-sm font-medium text-white"
          aria-live={tocado ? "polite" : "off"}
        >
          <Tono size={17} className={`shrink-0 ${v.aviso.tono === "alerta" ? "text-ambar" : "text-cyan"}`} aria-hidden="true" />
          <span key={v.aviso.clave} className="cambia">
            {panel.avisos[v.aviso.clave]}
          </span>
        </p>
      </section>
    </div>
  );
}
