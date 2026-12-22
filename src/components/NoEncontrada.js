"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import CampoPuntos from "./CampoPuntos";

// Página 404: el idioma sale de la dirección.
export default function NoEncontrada({ textos }) {
  const { lang } = useParams();
  const idioma = textos[lang] ? lang : "es";
  const t = textos[idioma];

  return (
    <section className="relative isolate overflow-hidden bg-noche text-white">
      <CampoPuntos />
      <div className="mx-auto max-w-7xl px-4 py-28 sm:px-6 sm:py-36">
        <h1 className="entra max-w-2xl text-balance font-display text-4xl font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">{t.titulo}</h1>
        <p className="entra mt-5 max-w-xl text-lg leading-relaxed text-[#c6d2e3] [--d:80ms]">{t.texto}</p>
        <div className="entra mt-9 flex flex-wrap gap-3 [--d:160ms]">
          <Link href={`/${idioma}`} className="inline-flex min-h-12 items-center rounded-xl bg-white px-6 font-semibold text-noche transition-[background-color,transform] duration-150 hover:bg-niebla active:scale-[0.97]">
            {t.volver}
          </Link>
          <Link href={`/${idioma}#contacto`} className="inline-flex min-h-12 items-center rounded-xl bg-azul px-6 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-azul-hondo active:scale-[0.97]">
            {t.asesoria}
          </Link>
        </div>
      </div>
    </section>
  );
}
