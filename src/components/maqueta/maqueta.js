import {
  Color, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Raycaster,
  Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { crearGotas, crearMateriales, crearModelo, MITAD } from "./modelo";

const DESDE = new Vector3(1, 0.98, 1).normalize();
const TOPE_GIRO = 0.8;
const CIAN = new Color("#21c7d9");
const AMBAR = new Color("#ffab2e");
const TIERRA_SECA = new Color("#33476c");
const TIERRA_HUMEDA = new Color("#1c4a86");

// Resorte: sigue a su meta y conserva la velocidad si la meta cambia a medio camino.
const resorte = (rigidez, freno, v = 0) => ({
  v, vel: 0, meta: v,
  paso(dt) {
    this.vel += ((this.meta - this.v) * rigidez - this.vel * freno) * dt;
    this.v += this.vel * dt;
  },
  quieto() {
    return Math.abs(this.meta - this.v) < 0.0008 && Math.abs(this.vel) < 0.0008;
  },
});

// Monta la maqueta en `lienzo`. Se dibuja solo mientras está a la vista.
// `alPintar(ids → posición en pantalla)` mueve los rótulos; `poner()` recibe el estado que manda el panel.
export async function crearMaqueta(lienzo, { ligero, reducido, alPintar, alSenalar, alUsar }) {
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const simbolo = await new TextureLoader().loadAsync("/marca/simbolo.png");
  simbolo.colorSpace = SRGBColorSpace;

  const escena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const cuarto = new RoomEnvironment();
  const entorno = pmrem.fromScene(cuarto, 0.04);
  escena.environment = entorno.texture;
  escena.environmentIntensity = 0.22;
  cuarto.dispose?.();
  pmrem.dispose();

  // Luz de luna desde arriba a la izquierda y un contraluz azul de marca.
  escena.add(new HemisphereLight("#d3e0f7", "#16233f", 0.7));
  const luna = new DirectionalLight("#fff8ec", 2.3);
  luna.position.set(-3.5, 9, 4.5);
  luna.castShadow = true;
  luna.shadow.mapSize.setScalar(ligero ? 1024 : 2048);
  Object.assign(luna.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 22 });
  luna.shadow.radius = 4;
  luna.shadow.normalBias = 0.03;
  escena.add(luna);
  const contra = new DirectionalLight("#3f86ff", 1.0);
  contra.position.set(6, 3.5, -7);
  escena.add(contra);

  const m = crearMateriales();
  const { mesa, nucleo, estaciones, aro } = crearModelo(m, simbolo);
  escena.add(mesa);
  const e = Object.fromEntries(estaciones.map((x) => [x.id, x]));
  estaciones.forEach((x) => (x.sube = resorte(130, 13)));
  m.tierra.color.copy(TIERRA_SECA);

  const lluvia = crearGotas(m, ligero ? 70 : 120, e.riego.aspersores, { alcance: 1.55, subida: 2.1 });
  e.riego.grupo.add(lluvia.malla);
  const chorro = crearGotas(m, 34, [[0.1, 0.3, 0.95]], { alcance: 1.15, subida: 2.6, chorro: true });
  e.tuberia.grupo.add(chorro.malla);

  // Lo que el panel puede mover.
  const s = {
    nivel: resorte(6, 5, 0.72),
    riego: resorte(14, 8),
    fuga: resorte(18, 9),
    charco: resorte(3.2, 3.6),
    valvula: resorte(16, 7, 0),
    marcha: resorte(4, 4, 1),
    temblor: resorte(10, 7),
    humedad: resorte(5, 5, 0),
    alertaTuberia: resorte(40, 13),
    alertaMotor: resorte(40, 13),
  };
  const senales = [];

  const camara = new PerspectiveCamera(20, 1, 1, 90);
  const mira = new Vector3(0, 0.9, 0);
  const punto = new Vector3();

  // Aleja la cámara hasta que la losa entera quepa, girada como sea, y la centra en el cuadro.
  function encuadrar(w = lienzo.parentElement.clientWidth, h = lienzo.parentElement.clientHeight, densidad) {
    if (!w || !h) return;
    renderer.setPixelRatio(densidad ?? Math.min(window.devicePixelRatio || 1, ligero ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.clearViewOffset();
    const r = MITAD * Math.SQRT2 * 0.93;
    const bordes = [[r, 0, -r], [-r, 0, r], [r, 0, r], [-r, 0, -r]].map(([x, y, z]) => [x / Math.SQRT2, y, z / Math.SQRT2]);
    bordes[2][1] = -0.5;
    bordes.push([-4.15, 4.75, -2.05], [0.75, 3.8, -0.3], [0.75, 3.4, -4.5]);
    let centroY = 0;
    for (let d = 20; d < 80; d += 0.4) {
      camara.position.copy(mira).addScaledVector(DESDE, d);
      camara.lookAt(mira);
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld();
      const p = bordes.map((b) => punto.set(...b).project(camara).clone());
      const ys = p.map((q) => q.y);
      const ancho = Math.max(...p.map((q) => Math.abs(q.x)));
      const alto = (Math.max(...ys) - Math.min(...ys)) / 2;
      centroY = (Math.max(...ys) + Math.min(...ys)) / 2;
      if (ancho < 0.985 && alto < 0.97) break;
    }
    camara.setViewOffset(w, h, 0, (-centroY * h) / 2, w, h);
  }

  const giro = resorte(26, 9);
  let arrastre = null;
  let activa = null;
  let mouse = null;
  let t = 0;
  let vuelta = 0;
  let viento = 0;
  let cuadro = 0;
  let anterior = 0;
  let visible = false;
  const rayo = new Raycaster();
  const ndc = new Vector2();
  const rotulos = {};

  function estacionEn(x, y) {
    const r = lienzo.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(ndc, camara);
    const toque = rayo.intersectObjects(estaciones.map((x) => x.grupo), true).find((i) => i.object.isMesh && i.object.visible);
    return e[toque?.object.userData.estacion] ?? null;
  }

  function activar(x) {
    if (x === activa) return;
    if (activa) activa.sube.meta = 0;
    activa = x;
    if (x) x.sube.meta = 1;
    lienzo.style.cursor = x ? "pointer" : "grab";
    alSenalar(x?.id ?? null);
    pedir();
  }

  function dibujar(dt = 0) {
    mesa.rotation.y = (reducido ? 0 : Math.sin(t * 0.3) * 0.1) + giro.v;

    // Levitar: la estación señalada se despega de la losa.
    for (const x of estaciones) {
      x.grupo.position.y = x.sube.v * 0.42;
      x.linea.u.uT.value = reducido ? 0.6 : t;
    }
    if (activa || aro.material.opacity > 0.01) {
      if (activa) {
        aro.position.x = activa.grupo.position.x;
        aro.position.z = activa.grupo.position.z;
        aro.scale.setScalar(activa.id === "aire" ? 0.7 : 1.45);
      }
      aro.material.opacity = Math.min(Math.max((activa ?? { sube: { v: 0 } }).sube.v, 0), 1) * 0.8;
    }

    // Equipos.
    e.agua.agua.scale.y = Math.max(s.nivel.v, 0.02);
    e.tuberia.valvula.rotation.y = s.valvula.v * Math.PI * 1.5;
    e.tuberia.charco.scale.setScalar(Math.max(s.charco.v, 0.001));
    e.tuberia.charco.visible = s.charco.v > 0.01;
    m.tierra.color.lerpColors(TIERRA_SECA, TIERRA_HUMEDA, Math.min(Math.max(s.humedad.v, 0), 1));
    lluvia.mover(t, s.riego.v);
    chorro.mover(t * 1.6, s.fuga.v);
    vuelta += dt * 5.5 * Math.max(s.marcha.v, 0);
    e.motor.volante.rotation.x = vuelta;
    const tiembla = s.temblor.v * 0.035 * (reducido ? 0 : 1);
    e.motor.cuerpo.position.set(Math.sin(t * 61) * tiembla, 0.92 + Math.sin(t * 73) * tiembla, 0);
    viento += dt * (1.6 + Math.sin(t * 0.5) * 0.7);
    e.aire.aspas.rotation.y = viento;
    e.energia.barras.forEach((b, i) => (b.scale.y = 0.55 + Math.sin(t * (0.7 + i * 0.35) + i * 2) * 0.28));

    // Avisos y órdenes que viajan por las líneas.
    const alertas = { tuberia: s.alertaTuberia.v, motor: s.alertaMotor.v };
    for (const id in alertas) {
      const a = Math.min(Math.max(alertas[id], 0), 1);
      e[id].linea.u.uAlerta.value = a;
      e[id].luz.material.color.lerpColors(CIAN, AMBAR, a);
      e[id].luz.children[0].material.color.copy(e[id].luz.material.color);
      e[id].luz.children[0].scale.setScalar(0.75 + a * (0.9 + (reducido ? 0 : Math.sin(t * 9) * 0.35)));
    }
    for (let i = senales.length - 1; i >= 0; i--) {
      const x = senales[i];
      x.p += dt / x.dura;
      const { u, largo } = e[x.id].linea;
      if (x.tipo === "aviso") u.uAviso.value = x.p < 1 ? x.p * (largo + 0.6) : -9;
      else u.uOrden.value = x.p < 1 ? largo - x.p * (largo + 0.6) : -9;
      if (x.p >= 1) {
        senales.splice(i, 1);
        x.listo?.();
      }
    }
    nucleo.ondas.forEach((o, i) => {
      const f = reducido ? (i + 1) / 3.2 : (t * 0.34 + i / 3) % 1;
      o.scale.setScalar(0.25 + f * 1.75);
      o.material.opacity = Math.pow(1 - f, 1.6) * 0.75;
    });
    nucleo.marca.position.y = 2.85 + (reducido ? 0 : Math.sin(t * 1.1) * 0.07);

    renderer.render(escena, camara);

    for (const x of estaciones) {
      punto.set(0, x.alto + 0.35, 0);
      x.grupo.localToWorld(punto).project(camara);
      const r = (rotulos[x.id] ??= {});
      r.x = ((punto.x + 1) / 2) * lienzo.clientWidth;
      r.y = ((1 - punto.y) / 2) * lienzo.clientHeight;
    }
    alPintar(rotulos);
  }

  const moviendo = () =>
    arrastre || senales.length || !giro.quieto() || estaciones.some((x) => !x.sube.quieto()) || Object.values(s).some((x) => !x.quieto()) || s.riego.meta || s.fuga.meta;

  function ciclo(ahora) {
    cuadro = 0;
    const dt = Math.min((ahora - anterior) / 1000, 0.05);
    anterior = ahora;
    t += dt;
    if (mouse && !arrastre) activar(estacionEn(mouse.x, mouse.y));
    // Dos pasos por cuadro: el resorte se mantiene estable en pantallas lentas.
    for (let i = 0; i < 2; i++) {
      giro.paso(dt / 2);
      estaciones.forEach((x) => x.sube.paso(dt / 2));
      for (const k in s) s[k].paso(dt / 2);
    }
    dibujar(dt);
    if (!reducido || moviendo()) pedir();
  }
  function pedir() {
    if (cuadro || !visible || document.hidden) return;
    if (!anterior || performance.now() - anterior > 200) anterior = performance.now();
    cuadro = requestAnimationFrame(ciclo);
  }
  function parar() {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
  }

  // Resistencia creciente al llegar al tope, en vez de un muro.
  const conTope = (x) => TOPE_GIRO * Math.tanh(x / TOPE_GIRO);
  const eventos = {
    pointermove(ev) {
      if (arrastre?.id === ev.pointerId) {
        const dx = ev.clientX - arrastre.x;
        if (!arrastre.movido && Math.abs(dx) > 6) {
          arrastre.movido = true;
          lienzo.setPointerCapture(ev.pointerId);
          activar(null);
          lienzo.style.cursor = "grabbing";
          alUsar();
        }
        if (arrastre.movido) {
          giro.vel = 0;
          giro.v = giro.meta = conTope(arrastre.desde + dx * 0.005);
        }
      } else if (ev.pointerType === "mouse") mouse = { x: ev.clientX, y: ev.clientY };
      pedir();
    },
    pointerdown(ev) {
      if (arrastre || ev.button !== 0) return;
      arrastre = { id: ev.pointerId, x: ev.clientX, desde: giro.v, movido: false };
      pedir();
    },
    pointerup(ev) {
      if (arrastre?.id !== ev.pointerId) return;
      if (!arrastre.movido && ev.pointerType !== "mouse") {
        const x = estacionEn(ev.clientX, ev.clientY);
        activar(x === activa ? null : x);
        if (x) alUsar();
      }
      soltar();
    },
    pointercancel: soltar,
    pointerleave() {
      mouse = null;
      if (!arrastre) activar(null);
    },
  };
  function soltar() {
    arrastre = null;
    giro.meta = 0; // vuelve sola a la vista compuesta
    lienzo.style.cursor = "grab";
    pedir();
  }
  for (const [tipo, fn] of Object.entries(eventos)) lienzo.addEventListener(tipo, fn);
  lienzo.style.cursor = "grab";

  const alOcultar = () => (document.hidden ? parar() : pedir());
  document.addEventListener("visibilitychange", alOcultar);
  const mirilla = new IntersectionObserver(([x]) => {
    visible = x.isIntersecting;
    if (visible) pedir();
    else parar();
  });
  mirilla.observe(lienzo);
  const medidor = new ResizeObserver(() => {
    encuadrar();
    dibujar();
  });
  medidor.observe(lienzo.parentElement);

  encuadrar();
  dibujar();

  return {
    // Cambia hacia dónde va cada equipo: { riego: 1, valvula: 0, ... }
    poner(metas) {
      for (const k in metas) s[k].meta = metas[k];
      pedir();
    },
    // "aviso" va del equipo al centro; "orden", del centro al equipo.
    enviar(id, tipo, listo) {
      senales.push({ id, tipo, p: 0, dura: reducido ? 0.01 : 0.75, listo });
      pedir();
    },
    // Saludo: una onda levanta las estaciones una tras otra, de atrás hacia adelante.
    saludar() {
      if (reducido) return;
      ["agua", "aire", "tuberia", "energia", "riego", "bodega", "residuos", "motor"].forEach((id, i) =>
        setTimeout(() => {
          e[id].sube.vel += 5;
          pedir();
        }, i * 70),
      );
    },
    // Dibuja la vista inicial al tamaño pedido, con fondo transparente. Así se genera public/maqueta/maqueta.webp.
    foto(w, h) {
      parar();
      t = 1.3;
      giro.v = giro.meta = 0;
      encuadrar(w, h, 1);
      dibujar();
      mesa.rotation.y = 0;
      renderer.render(escena, camara);
      return new Promise((listo) => lienzo.toBlob(listo, "image/webp", 0.88));
    },
    destruir() {
      parar();
      mirilla.disconnect();
      medidor.disconnect();
      document.removeEventListener("visibilitychange", alOcultar);
      for (const [tipo, fn] of Object.entries(eventos)) lienzo.removeEventListener(tipo, fn);
      escena.traverse((o) => {
        o.geometry?.dispose();
        for (const x of [o.material].flat()) {
          x?.map?.dispose();
          x?.dispose();
        }
      });
      entorno.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
