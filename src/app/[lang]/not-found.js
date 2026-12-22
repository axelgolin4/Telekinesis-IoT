import NoEncontrada from "@/components/NoEncontrada";
import { getContent, locales } from "@/data/content";

export default function NotFound() {
  return <NoEncontrada textos={Object.fromEntries(locales.map((l) => [l, { ...getContent(l).noEncontrada, asesoria: getContent(l).ui.asesoria }]))} />;
}
