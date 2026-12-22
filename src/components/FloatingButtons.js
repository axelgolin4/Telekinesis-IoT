"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/data/config";

// WhatsApp siempre a la mano. En celular se retira mientras hay otros botones de contacto a la vista ([data-acciones]).
export default function FloatingButtons({ ui }) {
  const ref = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const boton = ref.current;
    const aLaVista = new Set();
    const mirilla = new IntersectionObserver((entradas) => {
      for (const e of entradas) aLaVista[e.isIntersecting ? "add" : "delete"](e.target);
      boton.dataset.retirado = String(aLaVista.size > 0);
    });
    document.querySelectorAll("main [data-acciones]").forEach((x) => mirilla.observe(x));
    return () => {
      mirilla.disconnect();
      boton.dataset.retirado = "false";
    };
  }, [pathname]);

  return (
    <div ref={ref} className="flotan fixed bottom-5 right-5 z-50">
      <a
        href={whatsappLink(ui.mensajeBase)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ui.escribirA}
        className="grid h-14 w-14 place-items-center rounded-full bg-azul text-white shadow-[0_12px_28px_-10px_rgba(23,105,255,0.7)] transition-transform duration-150 ease-out hover:scale-105 active:scale-95"
      >
        <MessageCircle size={26} />
      </a>
    </div>
  );
}
