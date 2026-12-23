import { config } from "./config";
import { getContent, locales } from "./content";

// Dirección pública del sitio: la que leen los buscadores y la que sale al compartir.
export const sitioUrl = "https://www.telekinesisiot.site";

// Título, descripción, versión en el otro idioma y vista previa al compartir.
export function metaInicio(lang) {
  const { meta } = getContent(lang);
  return {
    metadataBase: new URL(sitioUrl),
    title: meta.titulo,
    description: meta.descripcion,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/es" },
    },
    openGraph: {
      type: "website",
      siteName: "Telekinesis IoT",
      locale: lang === "es" ? "es_GT" : "en_US",
      url: `/${lang}`,
      title: meta.titulo,
      description: meta.descripcion,
      images: [{ url: `/maqueta/compartir-${lang}.jpg`, width: 1200, height: 630, alt: meta.titulo }],
    },
    twitter: { card: "summary_large_image" },
  };
}

// Nombre, logo y contacto de la empresa en el formato que leen los buscadores. Va en el inicio.
export function datosEmpresa(lang) {
  const { meta } = getContent(lang);
  const inicio = `${sitioUrl}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${inicio}#sitio`,
        name: "Telekinesis IoT",
        alternateName: "telekinesisiot.site",
        url: inicio,
        inLanguage: locales,
        publisher: { "@id": `${inicio}#empresa` },
      },
      {
        "@type": "Organization",
        "@id": `${inicio}#empresa`,
        name: "Telekinesis IoT",
        url: inicio,
        logo: `${sitioUrl}/icon.png`,
        description: meta.descripcion,
        telephone: `+502 ${config.telefono}`,
        email: config.correo,
        address: { "@type": "PostalAddress", addressCountry: "GT" },
        areaServed: { "@type": "Country", name: "Guatemala" },
      },
    ],
  };
}
