import { getContent, locales } from "./content";

// Dirección pública del sitio. En Vercel sale sola; con un dominio propio se puede fijar en NEXT_PUBLIC_SITE_URL.
export const sitioUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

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
