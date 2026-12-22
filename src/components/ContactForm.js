"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { getContent } from "@/data/content";
import { whatsappLink } from "@/data/config";

const inputClass =
  "w-full min-h-12 rounded-xl border border-borde bg-tarjeta px-4 py-3 text-texto outline-none transition-[border-color,box-shadow] duration-150 focus:border-azul focus:ring-2 focus:ring-azul/20 aria-invalid:border-error aria-invalid:focus:ring-error/20";
const labelClass = "mb-1.5 block text-sm font-semibold text-texto";
const correoValido = /^\S+@\S+\.\S+$/;

// Formulario de asesoría. Por ahora arma el mensaje y lo abre en WhatsApp; está listo para conectarse a un backend o servicio de correo.
export default function ContactForm({ lang }) {
  const { contacto, soluciones, servicios } = getContent(lang);
  const f = contacto.campos;
  const [errores, setErrores] = useState({});
  const [enlace, setEnlace] = useState("");
  const solucion = useRef(null);

  // Quien viene desde una solución la encuentra ya elegida.
  useEffect(() => {
    const elegir = (e) => {
      const el = solucion.current;
      el.value = e.detail;
      el.dataset.elegida = "true";
      setTimeout(() => delete el.dataset.elegida, 1800);
    };
    window.addEventListener("telekinesis:solucion", elegir);
    return () => window.removeEventListener("telekinesis:solucion", elegir);
  }, []);

  function revisar(datos) {
    const e = {};
    if (!datos.nombre.trim()) e.nombre = contacto.errores.nombre;
    if (!correoValido.test(datos.correo.trim())) e.correo = contacto.errores.correo;
    if (!datos.descripcion.trim()) e.descripcion = contacto.errores.descripcion;
    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    const faltan = revisar(datos);
    setErrores(faltan);
    const primero = Object.keys(faltan)[0];
    if (primero) {
      setEnlace("");
      e.currentTarget.elements[primero].focus();
      return;
    }
    const url = whatsappLink(contacto.armar(datos));
    setEnlace(url);
    window.open(url, "_blank", "noopener");
  }

  // El error se quita en cuanto se corrige el campo.
  function alEscribir(e) {
    const { name, form } = e.target;
    if (errores[name] && !revisar(Object.fromEntries(new FormData(form)))[name]) setErrores(({ [name]: _, ...resto }) => resto);
  }

  const estado = (id) => (errores[id] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {});
  const falla = (id) =>
    errores[id] ? (
      <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-error">
        {errores[id]}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit} onInput={alEscribir} noValidate className="space-y-5 rounded-3xl bg-tarjeta p-6 ring-1 ring-borde sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className={labelClass}>{f.nombre}</label>
          <input id="nombre" name="nombre" required autoComplete="name" className={inputClass} {...estado("nombre")} />
          {falla("nombre")}
        </div>
        <div>
          <label htmlFor="empresa" className={labelClass}>
            {f.empresa} <span className="font-normal text-texto-2">({contacto.opcional})</span>
          </label>
          <input id="empresa" name="empresa" autoComplete="organization" className={inputClass} />
        </div>
        <div>
          <label htmlFor="correo" className={labelClass}>{f.correo}</label>
          <input id="correo" name="correo" type="email" required autoComplete="email" className={inputClass} {...estado("correo")} />
          {falla("correo")}
        </div>
        <div>
          <label htmlFor="telefono" className={labelClass}>
            {f.telefono} <span className="font-normal text-texto-2">({contacto.opcional})</span>
          </label>
          <input id="telefono" name="telefono" type="tel" autoComplete="tel" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="solucion" className={labelClass}>{f.solucion}</label>
        <select ref={solucion} id="solucion" name="solucion" className={`${inputClass} campo-solucion`} defaultValue={soluciones.lista[0].nombre}>
          {soluciones.lista.map((s) => (
            <option key={s.id} value={s.nombre}>
              {s.titulo}
            </option>
          ))}
          {servicios.grupos.map((g) => (
            <option key={g.id} value={g.titulo}>
              {g.titulo}
            </option>
          ))}
          <option value={contacto.otra}>{contacto.otra}</option>
        </select>
      </div>
      <div>
        <label htmlFor="descripcion" className={labelClass}>{f.descripcion}</label>
        <textarea id="descripcion" name="descripcion" rows={4} required className={inputClass} {...estado("descripcion")} />
        {falla("descripcion")}
      </div>
      <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-azul font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-azul-hondo active:scale-[0.98]">
        <Send size={18} /> {contacto.enviar}
      </button>
      <div role="status">
        {enlace && (
          <p className="cambia flex items-start gap-3 rounded-xl bg-superficie px-4 py-3 text-texto">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-enlace" aria-hidden="true" />
            <span>
              {contacto.enviado}{" "}
              <a href={enlace} target="_blank" rel="noopener noreferrer" className="font-semibold text-enlace underline underline-offset-4">
                {contacto.abrir}
              </a>
            </span>
          </p>
        )}
      </div>
    </form>
  );
}
