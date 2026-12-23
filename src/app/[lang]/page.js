import { ArrowRight, Code2, Cpu, LayoutDashboard, Mail, MapPin, MessageCircle, Phone, Workflow } from "lucide-react";
import CampoPuntos from "@/components/CampoPuntos";
import Capas from "@/components/Capas";
import ContactForm from "@/components/ContactForm";
import HeroVivo from "@/components/HeroVivo";
import Revelar from "@/components/Revelar";
import Soluciones from "@/components/Soluciones";
import { getContent } from "@/data/content";
import { config, telLink, whatsappLink } from "@/data/config";
import { datosEmpresa } from "@/data/sitio";

const iconosServicio = { software: Code2, automatizacion: Workflow, iot: Cpu, datos: LayoutDashboard };

const Titulo = ({ children, claro = false, className = "" }) => (
  <h2
    className={`text-balance font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[2.6rem] ${
      claro ? "text-white" : "text-texto"
    } ${className}`}
  >
    {children}
  </h2>
);

export default async function Home({ params }) {
  const { lang } = await params;
  const c = getContent(lang);
  const { hero, nosotros, soluciones, servicios, valor, tecnologia, proceso, cta, contacto, ui } = c;
  const [solucionCompleta, unEquipo, hermana] = nosotros.puntos;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEmpresa(lang)).replace(/</g, "\\u003c") }}
      />

      {/* Inicio: la maqueta y el panel que la mueve */}
      <section id="inicio" className="relative isolate scroll-mt-20 overflow-hidden bg-noche text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-noche via-noche to-[#0f2c66]" />
        <div className="reticula absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-x-6 gap-y-8 px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[5fr_7fr] lg:pb-16 lg:pt-6">
          <div>
            <h1 className="entra text-balance font-display text-4xl font-semibold leading-[1.06] tracking-[-0.025em] sm:text-6xl lg:text-[3.2rem] xl:text-6xl">
              {hero.titulo}
            </h1>
            <p className="entra mt-6 max-w-xl text-lg leading-relaxed text-[#b9c6d8] [--d:80ms]">{hero.subtitulo}</p>
            <div data-acciones className="entra mt-9 grid gap-3 [--d:160ms] sm:flex sm:flex-wrap">
              <a
                href="#contacto"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-azul px-6 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-azul-hondo active:scale-[0.97]"
              >
                {ui.asesoria}
              </a>
              <a
                href="#soluciones"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-semibold text-noche transition-[background-color,transform] duration-150 hover:bg-niebla active:scale-[0.97]"
              >
                {hero.explorar} <ArrowRight size={18} className="transition-transform duration-200 ease-out group-hover:translate-x-1" />
              </a>
            </div>
          </div>
          <HeroVivo lang={lang} textos={hero.maqueta} />
        </div>
      </section>

      {/* Nosotros: lo que lleva dentro una solución, por capas */}
      <section id="nosotros" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-x-12 gap-y-14 px-4 py-24 sm:px-6 sm:py-28 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Titulo>{nosotros.titulo}</Titulo>
          <p className="mt-6 text-lg leading-relaxed text-texto-2">{nosotros.texto}</p>
          <p className="mt-6 text-lg leading-relaxed text-texto">{solucionCompleta}</p>
          <p className="mt-10 text-balance font-display text-2xl font-medium leading-snug text-enlace">{nosotros.eslogan}</p>
          <p className="mt-4 text-texto-2">{hermana}</p>
        </div>
        <div className="lg:col-span-6 lg:justify-self-end">
          <Capas nombres={nosotros.capas} pie={unEquipo} />
        </div>
      </section>

      {/* Soluciones */}
      <section id="soluciones" className="scroll-mt-16 bg-superficie py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Titulo>{soluciones.titulo}</Titulo>
            <p className="mt-4 text-lg leading-relaxed text-texto-2">{soluciones.intro}</p>
          </div>
          <Soluciones lista={soluciones.lista} pedir={soluciones.pedir} />
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-24 sm:px-6 sm:py-28">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <Titulo className="lg:col-span-6">{servicios.titulo}</Titulo>
          <p className="max-w-xl text-lg leading-relaxed text-texto-2 lg:col-span-6">{servicios.intro}</p>
        </div>
        <Revelar as="ul" grupo paso={90} className="mt-12">
          {servicios.grupos.map((g) => {
            const Icon = iconosServicio[g.id];
            return (
              <li key={g.id} className="servicio grid gap-x-12 gap-y-3 py-7 sm:py-8 lg:grid-cols-12">
                <h3 className="flex items-center gap-4 font-display text-xl font-semibold text-texto sm:text-2xl lg:col-span-6">
                  <Icon size={24} className="shrink-0 text-enlace" aria-hidden="true" />
                  {g.titulo}
                </h3>
                <ul className="flex flex-col gap-1.5 pl-10 text-[1.05rem] text-texto-2 lg:col-span-6 lg:pl-0 lg:pt-0.5">
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </Revelar>
      </section>

      {/* Lo que gana la operación: cada beneficio se enciende al pasar por el centro de la pantalla */}
      <section className="bg-noche py-24 text-white sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
            <Titulo claro>{valor.titulo}</Titulo>
            <ul className="mt-8 space-y-3 text-[#b9c6d8]">
              {valor.extra.map((e) => (
                <li key={e} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <ul className="space-y-14 sm:space-y-20 lg:col-span-7">
            {valor.lista.map((v) => (
              <li key={v.id} className="valor">
                <h3 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">{v.titulo}</h3>
                <p className="mt-3 max-w-lg text-lg leading-relaxed text-[#d3ddeb]">{v.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tecnología: el camino que recorre un dato */}
      <section id="tecnologia" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-24 sm:px-6 sm:py-28">
        <div className="max-w-2xl">
          <Titulo>{tecnologia.titulo}</Titulo>
          <p className="mt-4 text-lg leading-relaxed text-texto-2">{tecnologia.intro}</p>
        </div>
        <div className="camino mt-14">
          <span className="camino-linea" aria-hidden="true" />
          <Revelar as="ol" grupo paso={110} className="grid gap-x-6 gap-y-10 lg:grid-cols-6">
            {tecnologia.categorias.map((t, i) => (
              <li key={t.id} className="relative pl-11 lg:pl-0 lg:pt-12">
                <span className="camino-nodo" style={{ "--i": i }} aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold leading-snug text-texto lg:min-h-[3.1rem]">{t.titulo}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-texto-2 lg:flex-col">
                  {t.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </li>
            ))}
          </Revelar>
        </div>
      </section>

      {/* Proceso: una escalera, un peldaño por etapa */}
      <section className="overflow-hidden bg-superficie py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Titulo>{proceso.titulo}</Titulo>
          <Revelar as="ol" grupo paso={140} className="escalera mt-12 lg:mt-0 lg:grid lg:grid-cols-4">
            {proceso.pasos.map((p, i) => (
              <li key={p.titulo} className="peldano" style={{ "--i": i }}>
                <span className="font-display text-4xl font-semibold text-enlace" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-texto">{p.titulo}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-texto-2">{p.texto}</p>
              </li>
            ))}
          </Revelar>
        </div>
      </section>

      {/* Llamado: la retícula se mueve sin tocarla */}
      <section className="px-4 py-20 sm:px-6">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-noche to-noche-2 px-6 py-16 text-white sm:px-14 sm:py-20">
          <CampoPuntos />
          <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <Titulo claro>{cta.titulo}</Titulo>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#c6d2e3]">{cta.texto}</p>
            </div>
            <div data-acciones className="lg:justify-self-end">
              <a
                href="#contacto"
                className="group inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-xl bg-azul px-5 text-[0.95rem] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-azul-hondo active:scale-[0.97] sm:px-6 sm:text-base"
              >
                {cta.boton}{" "}
                <ArrowRight size={18} className="hidden transition-transform duration-200 ease-out group-hover:translate-x-1 sm:block" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-4 pb-24 pt-8 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Titulo>{contacto.titulo}</Titulo>
          <p className="mt-4 text-lg leading-relaxed text-texto-2">{contacto.intro}</p>
          <ul className="mt-8 space-y-2">
            <li>
              <a href={telLink()} className="inline-flex min-h-11 items-center gap-3 text-texto hover:text-enlace">
                <Phone size={20} className="text-enlace" aria-hidden="true" /> +502 {config.telefono}
              </a>
            </li>
            <li>
              <a href={`mailto:${config.correo}`} className="inline-flex min-h-11 items-center gap-3 break-all text-texto hover:text-enlace">
                <Mail size={20} className="shrink-0 text-enlace" aria-hidden="true" /> {config.correo}
              </a>
            </li>
            <li className="flex min-h-11 items-center gap-3 text-texto">
              <MapPin size={20} className="text-enlace" aria-hidden="true" /> {contacto.pais}
            </li>
          </ul>
          <a
            data-acciones
            href={whatsappLink(ui.mensajeBase)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-noche px-6 font-semibold text-white ring-1 ring-white/10 transition-[background-color,transform] duration-150 hover:bg-noche-2 active:scale-[0.97]"
          >
            <MessageCircle size={20} /> {contacto.directo}
          </a>
        </div>
        <div data-acciones className="lg:col-span-7">
          <ContactForm lang={lang} />
        </div>
      </section>
    </>
  );
}
