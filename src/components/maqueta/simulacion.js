// Lo que pasa al apretar cada botón del panel: el equipo avisa, el centro decide y la orden regresa.
// Son datos de ejemplo; no hay ningún equipo real conectado.

export const INICIO = { humedad: 34, caudal: 12, vibracion: 2.4, en: {}, aviso: { clave: "ok", tono: "ok" } };

const RITMO = { humedad: 0.035, caudal: 0.16, vibracion: 0.09 };

export function crearSimulacion(alCambiar, maqueta) {
  const v = { humedad: INICIO.humedad, caudal: INICIO.caudal, vibracion: INICIO.vibracion };
  const meta = { ...v };
  const en = {};
  let aviso = INICIO.aviso;
  let pulso = 0;
  const relojes = new Set();

  const avisar = () => alCambiar({ ...v, en: { ...en }, aviso });
  const mover = (metas) => maqueta()?.poner(metas);
  const enviar = (id, tipo) => maqueta()?.enviar(id, tipo);
  const decir = (clave, tono) => (aviso = { clave, tono });

  function avanzar() {
    let quieto = true;
    for (const k in v) {
      const falta = meta[k] - v[k];
      if (Math.abs(falta) > 0.04) {
        v[k] += falta * RITMO[k] + Math.sign(falta) * 0.02;
        quieto = false;
      } else v[k] = meta[k];
    }
    if (quieto && !Object.values(en).some(Boolean)) {
      clearInterval(pulso);
      pulso = 0;
    }
    avisar();
  }

  function guion(id, pasos) {
    if (en[id]) return;
    en[id] = true;
    pulso ||= setInterval(avanzar, 100);
    pasos.forEach(([ms, hacer], i) => {
      const reloj = setTimeout(() => {
        relojes.delete(reloj);
        hacer();
        if (i === pasos.length - 1) {
          en[id] = false;
          if (!Object.values(en).some(Boolean)) decir("ok", "ok");
        }
        avisar();
      }, ms);
      relojes.add(reloj);
    });
  }

  return {
    riego: () =>
      guion("riego", [
        [0, () => (decir("riego1", "orden"), enviar("riego", "orden"))],
        [750, () => (decir("riego2", "orden"), mover({ riego: 1, humedad: 1, nivel: 0.58 }), (meta.humedad = 60))],
        [7200, () => (decir("riego3", "ok"), mover({ riego: 0 }))],
        [10500, () => (mover({ humedad: 0, nivel: 0.72 }), (meta.humedad = INICIO.humedad))],
      ]),
    fuga: () =>
      guion("fuga", [
        [0, () => (decir("fuga1", "alerta"), mover({ fuga: 1, charco: 1 }), (meta.caudal = 31))],
        [1300, () => (mover({ alertaTuberia: 1 }), enviar("tuberia", "aviso"))],
        [2100, () => decir("fuga2", "alerta")],
        [3500, () => enviar("tuberia", "orden")],
        [4250, () => (decir("fuga3", "ok"), mover({ valvula: 1, fuga: 0 }), (meta.caudal = 0))],
        [5400, () => mover({ alertaTuberia: 0, charco: 0 })],
        [9000, () => (mover({ valvula: 0 }), (meta.caudal = INICIO.caudal))],
      ]),
    motor: () =>
      guion("motor", [
        [0, () => (decir("motor1", "alerta"), mover({ temblor: 1 }), (meta.vibracion = 7.8))],
        [1700, () => (mover({ alertaMotor: 1 }), enviar("motor", "aviso"))],
        [2500, () => decir("motor2", "alerta")],
        [4100, () => enviar("motor", "orden")],
        [4850, () => (decir("motor3", "ok"), mover({ marcha: 0, temblor: 0 }), (meta.vibracion = 0))],
        [6400, () => mover({ alertaMotor: 0 })],
        [9600, () => (mover({ marcha: 1 }), (meta.vibracion = INICIO.vibracion))],
      ]),
    parar() {
      clearInterval(pulso);
      relojes.forEach(clearTimeout);
    },
  };
}
