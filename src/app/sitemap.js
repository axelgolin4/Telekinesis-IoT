import { locales } from "@/data/content";
import { sitioUrl } from "@/data/sitio";

export default function sitemap() {
  const languages = Object.fromEntries(locales.map((l) => [l, `${sitioUrl}/${l}`]));
  return locales.map((l) => ({ url: `${sitioUrl}/${l}`, alternates: { languages } }));
}
