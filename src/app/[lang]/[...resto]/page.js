import { notFound } from "next/navigation";

// Cualquier dirección que no existe dentro de /es o /en muestra la página 404 del sitio (not-found.js).
export default function Resto() {
  notFound();
}
