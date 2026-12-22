import {
  AdditiveBlending, BoxGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry, CurvePath, CylinderGeometry, DoubleSide,
  ExtrudeGeometry, Float32BufferAttribute, BufferGeometry, Group, InstancedMesh, LineCurve3, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, QuadraticBezierCurve3, RepeatWrapping, RingGeometry, ShaderMaterial, Shape, SphereGeometry,
  Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Maqueta nocturna de una operación. Todo está modelado aquí con formas simples: arcilla clara sobre una losa azul noche,
// y el color solo donde hay agua, cultivo o señal.

const lienzoDe = (w, h, pinta) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pinta(c.getContext("2d"));
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
};

export function crearMateriales() {
  const reticula = lienzoDe(64, 64, (g) => {
    g.fillStyle = "#1c2f53";
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#35528a";
    g.beginPath();
    g.arc(32, 32, 3, 0, 7);
    g.fill();
  });
  reticula.wrapS = reticula.wrapT = RepeatWrapping;
  reticula.repeat.set(2, 2);
  reticula.anisotropy = 8;
  const celdas = lienzoDe(256, 128, (g) => {
    g.fillStyle = "#123a86";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#6f9be6";
    g.lineWidth = 2;
    for (let x = 0; x <= 256; x += 42.66) g.strokeRect(x, -2, 42.66, 132);
    for (let y = 0; y <= 128; y += 42.66) g.strokeRect(-2, y, 260, 42.66);
  });
  const halo = lienzoDe(64, 64, (g) => {
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, "rgba(255,255,255,1)");
    d.addColorStop(0.25, "rgba(255,255,255,.45)");
    d.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = d;
    g.fillRect(0, 0, 64, 64);
  });
  return {
    arcilla: new MeshStandardMaterial({ color: "#e3e8f0", roughness: 0.72 }),
    acero: new MeshStandardMaterial({ color: "#93a9cc", roughness: 0.4, metalness: 0.35 }),
    pizarra: new MeshStandardMaterial({ color: "#3a5687", roughness: 0.6 }),
    tierra: new MeshStandardMaterial({ color: "#2f4670", roughness: 0.95 }),
    hoja: new MeshStandardMaterial({ color: "#1fd1a5", roughness: 0.6, side: DoubleSide }),
    solar: new MeshStandardMaterial({ map: celdas, roughness: 0.25, metalness: 0.15 }),
    losa: new MeshStandardMaterial({ color: "#24375c", roughness: 0.8 }),
    tapa: new MeshStandardMaterial({ map: reticula, roughness: 0.9 }),
    agua: new MeshStandardMaterial({ color: "#2f8bff", roughness: 0.12, emissive: "#0b4fd0", emissiveIntensity: 0.55, transparent: true, opacity: 0.9 }),
    gota: new MeshBasicMaterial({ color: "#8fd0ff", toneMapped: false }),
    vidrio: new MeshStandardMaterial({ color: "#dcebff", roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false }),
    luz: new MeshBasicMaterial({ color: "#21c7d9", toneMapped: false }),
    halo: new SpriteMaterial({ map: halo, color: "#21c7d9", blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55, toneMapped: false }),
  };
}

const cil = (r1, r2, h, lados = 32, abierto = false) => new CylinderGeometry(r1, r2, h, lados, 1, abierto);
const caja = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));

// Junta en una sola malla por material todo lo que no se mueve: pocas llamadas de dibujo, también en celular.
class Obra {
  constructor(m) {
    this.m = m;
    this.partes = new Map();
    this.grupo = new Group();
  }
  pon(material, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const guia = new Object3D();
    guia.position.set(x, y, z);
    guia.rotation.set(rx, ry, rz);
    guia.updateMatrix();
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(guia.matrix);
    if (!this.partes.has(material)) this.partes.set(material, []);
    this.partes.get(material).push(g);
    return this;
  }
  suelta(malla, x = 0, y = 0, z = 0) {
    malla.position.set(x, y, z);
    this.grupo.add(malla);
    return malla;
  }
  // Punto de luz del sensor: así se reconoce qué está conectado.
  sensor(x, y, z) {
    const luz = new Mesh(new SphereGeometry(0.075, 16, 12), this.m.luz.clone());
    const halo = new Sprite(this.m.halo.clone());
    halo.scale.setScalar(0.75);
    luz.add(halo);
    this.luz = this.suelta(luz, x, y, z);
    return this;
  }
  cierra() {
    for (const [material, lista] of this.partes) {
      const malla = new Mesh(mergeGeometries(lista), this.m[material]);
      malla.castShadow = malla.receiveShadow = true;
      this.grupo.add(malla);
      lista.forEach((g) => g.dispose());
    }
    return this;
  }
}

function tanque(m) {
  const o = new Obra(m);
  for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) o.pon("acero", cil(0.065, 0.075, 1.3, 12), x, 0.65, z);
  for (const s of [-1, 1]) {
    o.pon("acero", cil(0.03, 0.03, 1.62, 8), 0, 0.65, 0.62 * s, 0, 0, 0.87);
    o.pon("acero", cil(0.03, 0.03, 1.62, 8), 0.62 * s, 0.65, 0, 0.87, 0, 0);
  }
  o.pon("arcilla", cil(1.04, 1.04, 0.12, 48), 0, 1.33, 0);
  for (const y of [1.44, 2.14, 2.86]) o.pon("arcilla", new TorusGeometry(0.93, 0.04, 10, 56), 0, y, 0, Math.PI / 2);
  o.pon("arcilla", new ConeGeometry(1.06, 0.46, 48), 0, 3.12, 0);
  o.pon("acero", cil(0.12, 0.12, 0.16, 20), 0, 3.38, 0);
  o.pon("acero", cil(0.11, 0.11, 1.2, 20), 0, 0.72, 0);
  const vidrio = o.suelta(new Mesh(cil(0.92, 0.92, 1.44, 48, true), m.vidrio), 0, 2.14, 0);
  vidrio.renderOrder = 2;
  const geo = cil(0.86, 0.86, 1.4, 48);
  geo.translate(0, 0.7, 0);
  const agua = o.suelta(new Mesh(geo, m.agua), 0, 1.4, 0);
  agua.renderOrder = 1;
  return { ...o.sensor(0, 3.52, 0).cierra(), agua, alto: 3.75 };
}

function tuberia(m) {
  const o = new Obra(m);
  o.pon("acero", cil(0.11, 0.11, 3.8, 20), 0, 0.24, 0.2, Math.PI / 2);
  for (const z of [-1.7, -0.78, 0.18, 1.35, 2.05]) o.pon("acero", cil(0.19, 0.19, 0.09, 24), 0, 0.24, z, Math.PI / 2);
  for (const z of [-1.2, 0.5, 1.7]) o.pon("pizarra", caja(0.34, 0.2, 0.16, 0.03), 0, 0.1, z);
  o.pon("arcilla", caja(0.42, 0.42, 0.52, 0.12), 0, 0.27, -0.3);
  o.pon("acero", cil(0.05, 0.05, 0.42, 12), 0, 0.62, -0.3);
  const rueda = new Obra(m);
  rueda.pon("arcilla", new TorusGeometry(0.33, 0.05, 10, 36), 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 3; i++) rueda.pon("arcilla", cil(0.03, 0.03, 0.62, 8), 0, 0, 0, Math.PI / 2, 0, (i * Math.PI) / 3);
  rueda.pon("arcilla", cil(0.08, 0.08, 0.1, 16));
  const valvula = o.suelta(rueda.cierra().grupo, 0, 0.86, -0.3);
  const charco = o.suelta(new Mesh(new CircleGeometry(0.95, 48), m.agua), 0.66, 0.02, 0.95);
  charco.rotation.x = -Math.PI / 2;
  charco.scale.setScalar(0.001);
  o.pon("pizarra", cil(0.16, 0.2, 0.12, 24), 1.1, 0.06, 0);
  return { ...o.sensor(1.1, 0.17, 0).cierra(), valvula, charco, alto: 1.25 };
}

const FILAS = 5;
const POR_FILA = 10;
function cultivo(m) {
  const o = new Obra(m);
  for (let f = 0; f < FILAS; f++) o.pon("tierra", caja(3.5, 0.2, 0.42, 0.09), 0, 0.08, (f - 2) * 0.62);
  o.pon("acero", cil(0.06, 0.06, 3.1, 14), -1.86, 0.2, 0, Math.PI / 2);
  for (const x of [-0.95, 0.95]) {
    o.pon("acero", cil(0.035, 0.035, 1.02, 12), x, 0.5, 0.31);
    o.pon("arcilla", cil(0.1, 0.06, 0.12, 16), x, 1.05, 0.31);
  }
  const hojas = [];
  for (let i = 0; i < 4; i++) {
    const h = new ConeGeometry(0.075, 0.42, 4);
    h.scale(1, 1, 0.35);
    h.translate(0, 0.21, 0);
    h.rotateX(0.55);
    h.rotateY((i * Math.PI) / 2 + 0.4);
    hojas.push(h);
  }
  const mata = mergeGeometries(hojas);
  const plantas = new InstancedMesh(mata, m.hoja, FILAS * POR_FILA);
  plantas.castShadow = true;
  const guia = new Object3D();
  for (let i = 0; i < FILAS * POR_FILA; i++) {
    const f = Math.floor(i / POR_FILA);
    const azar = Math.sin(i * 12.9898) * 0.5 + 0.5;
    guia.position.set(((i % POR_FILA) - 4.5) * 0.35, 0.17, (f - 2) * 0.62);
    guia.rotation.y = azar * 3;
    guia.scale.setScalar(0.82 + azar * 0.36);
    guia.updateMatrix();
    plantas.setMatrixAt(i, guia.matrix);
  }
  o.suelta(plantas);
  o.pon("arcilla", cil(0.05, 0.02, 0.5, 12), 1.98, 0.25, 0.6);
  o.pon("arcilla", caja(0.2, 0.2, 0.2, 0.05), 1.98, 0.52, 0.6);
  return { ...o.sensor(1.98, 0.68, 0.6).cierra(), aspersores: [[-0.95, 1.1, 0.31], [0.95, 1.1, 0.31]], alto: 1.3 };
}

function motor(m) {
  const o = new Obra(m);
  o.pon("pizarra", caja(3.1, 0.2, 1.7, 0.08), 0, 0.1, 0);
  const cuerpo = new Obra(m);
  cuerpo.pon("arcilla", cil(0.56, 0.56, 1.45, 40), -0.45, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    cuerpo.pon("arcilla", new BoxGeometry(1.15, 0.13, 0.05), -0.42, Math.cos(a) * 0.6, Math.sin(a) * 0.6, a);
  }
  cuerpo.pon("acero", cil(0.63, 0.63, 0.16, 40), 0.27, 0, 0, 0, 0, Math.PI / 2);
  cuerpo.pon("acero", cil(0.6, 0.63, 0.26, 40), -1.2, 0, 0, 0, 0, Math.PI / 2);
  cuerpo.pon("arcilla", caja(0.5, 0.26, 0.42, 0.06), -0.5, 0.74, 0);
  cuerpo.pon("acero", cil(0.1, 0.1, 0.95, 20), 0.75, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-0.95, 0.1]) cuerpo.pon("pizarra", caja(0.22, 0.36, 1.0, 0.05), x, -0.56, 0);
  cuerpo.sensor(-0.5, 0.94, 0);
  const cuerpoG = o.suelta(cuerpo.cierra().grupo, 0, 0.92, 0);
  o.pon("pizarra", caja(0.2, 0.86, 0.34, 0.05), 1.32, 0.6, 0);
  const r = new Obra(m);
  r.pon("arcilla", new TorusGeometry(0.56, 0.1, 14, 44), 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    r.pon("arcilla", cil(0.045, 0.045, 0.52, 10), 0, Math.cos(a) * 0.27, Math.sin(a) * 0.27, a);
  }
  r.pon("acero", cil(0.15, 0.15, 0.26, 24), 0, 0, 0, 0, 0, Math.PI / 2);
  const volante = r.cierra().grupo;
  volante.position.x = 0.86;
  cuerpoG.add(volante);
  return { ...o.cierra(), luz: cuerpo.luz, cuerpo: cuerpoG, volante, alto: 2.15 };
}

function energia(m) {
  const o = new Obra(m);
  for (const z of [-0.85, 0.75]) {
    for (const x of [-1.05, 0.55]) {
      o.pon("acero", cil(0.045, 0.045, 0.5, 10), x, 0.25, z + 0.32);
      o.pon("acero", cil(0.045, 0.045, 1.02, 10), x, 0.5, z - 0.32);
    }
    o.pon("arcilla", caja(2.72, 0.08, 1.24, 0.03), -0.25, 0.78, z, 0.56);
    const placa = new BoxGeometry(2.58, 0.02, 1.1);
    o.pon("solar", placa, -0.25, 0.826, z + 0.026, 0.56);
  }
  o.pon("pizarra", caja(0.9, 0.12, 0.7, 0.04), 1.72, 0.06, 0.9);
  o.pon("arcilla", caja(0.7, 1.25, 0.5, 0.06), 1.72, 0.74, 0.9);
  const barras = [0, 1, 2].map((i) => {
    const g = new BoxGeometry(0.1, 0.62, 0.02);
    g.translate(0, 0.31, 0);
    return o.suelta(new Mesh(g, m.luz), 1.54 + i * 0.18, 0.5, 1.16);
  });
  return { ...o.sensor(1.72, 1.45, 0.9).cierra(), barras, alto: 1.75 };
}

function contenedores(m) {
  const o = new Obra(m);
  const niveles = [0.9, 0.35, 0.6];
  const barras = niveles.map((n, i) => {
    const x = (i - 1) * 0.98;
    const g = cil(0.52, 0.42, 0.9, 4).toNonIndexed();
    g.computeVertexNormals();
    o.pon("arcilla", g, x, 0.58, 0, 0, Math.PI / 4);
    o.pon("pizarra", caja(0.82, 0.1, 0.82, 0.04), x, 1.08, 0);
    o.pon("pizarra", caja(0.3, 0.06, 0.1, 0.02), x, 1.15, 0.3);
    for (const s of [-0.24, 0.24]) o.pon("pizarra", cil(0.1, 0.1, 0.08, 16), x + s, 0.1, 0.2, 0, 0, Math.PI / 2);
    const b = new BoxGeometry(0.1, 0.6, 0.02);
    b.translate(0, 0.3, 0);
    const barra = o.suelta(new Mesh(b, m.luz), x, 0.3, 0.33);
    barra.rotation.x = 0.078;
    barra.scale.y = n;
    return barra;
  });
  return { ...o.sensor(-0.98, 1.22, 0).cierra(), barras, alto: 1.45 };
}

function estacionAire(m) {
  const o = new Obra(m);
  o.pon("pizarra", cil(0.4, 0.46, 0.14, 32), 0, 0.07, 0);
  o.pon("acero", cil(0.045, 0.06, 2.3, 16), 0, 1.2, 0);
  o.pon("acero", cil(0.03, 0.03, 0.95, 10), 0, 1.72, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) o.pon("arcilla", cil(0.2, 0.24, 0.045, 28), 0.42, 1.28 + i * 0.09, 0);
  o.pon("arcilla", caja(0.34, 0.42, 0.2, 0.05), 0, 0.92, 0.1);
  const g = new Obra(m);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    g.pon("arcilla", cil(0.022, 0.022, 0.42, 8), Math.cos(a) * 0.21, 0, -Math.sin(a) * 0.21, 0, a, Math.PI / 2);
    g.pon("arcilla", new SphereGeometry(0.12, 18, 10, 0, Math.PI), Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42, 0, a);
  }
  g.pon("acero", cil(0.06, 0.06, 0.12, 16));
  const aspas = o.suelta(g.cierra().grupo, 0, 2.4, 0);
  return { ...o.sensor(-0.42, 1.8, 0).cierra(), aspas, alto: 2.7 };
}

function bodega(m) {
  const o = new Obra(m);
  o.pon("arcilla", caja(1.7, 1.05, 2.1, 0.04), 0, 0.52, 0);
  const perfil = new Shape();
  perfil.moveTo(-0.98, 0).lineTo(0, 0.52).lineTo(0.98, 0).lineTo(0.98, -0.08).lineTo(-0.98, -0.08);
  o.pon("pizarra", new ExtrudeGeometry(perfil, { depth: 2.3, bevelEnabled: false }), 0, 1.1, -1.15);
  o.pon("acero", new BoxGeometry(0.86, 0.74, 0.03), 0, 0.38, 1.06);
  for (let i = 0; i < 4; i++) o.pon("pizarra", new BoxGeometry(0.86, 0.02, 0.01), 0, 0.16 + i * 0.16, 1.08);
  for (const z of [-0.5, 0.25]) o.pon("solar", new BoxGeometry(0.02, 0.34, 0.46), 0.86, 0.62, z);
  return { ...o.sensor(0, 1.72, 1.0).cierra(), alto: 1.8 };
}

function centro(m, simbolo) {
  const o = new Obra(m);
  o.pon("pizarra", cil(0.98, 1.06, 0.16, 6), 0, 0.08, 0);
  o.pon("arcilla", cil(0.62, 0.72, 0.16, 6), 0, 0.24, 0);
  o.pon("arcilla", cil(0.06, 0.12, 1.45, 20), 0, 1.0, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    o.pon("arcilla", caja(0.16, 0.5, 0.07, 0.03), Math.cos(a) * 0.2, 1.38, -Math.sin(a) * 0.2, 0, a + Math.PI / 2);
  }
  const ondas = [0, 1, 2].map(() => {
    const onda = o.suelta(
      new Mesh(new RingGeometry(0.96, 1, 72), new MeshBasicMaterial({ color: "#21c7d9", transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false })),
      0, 1.72, 0,
    );
    onda.rotation.x = -Math.PI / 2;
    return onda;
  });
  // El símbolo de la marca, tal como fue entregado, siempre de frente.
  const marca = o.suelta(new Sprite(new SpriteMaterial({ map: simbolo, transparent: true, depthWrite: false, toneMapped: false })), 0, 2.85, 0);
  marca.scale.set(1.58, 1.75, 1);
  const resplandor = o.suelta(new Sprite(m.halo.clone()), 0, 2.85, 0);
  resplandor.scale.setScalar(4);
  resplandor.material.color.set("#1769ff");
  resplandor.material.opacity = 0.5;
  resplandor.renderOrder = -1;
  return { ...o.cierra(), ondas, marca };
}

// Líneas de datos: una cinta con brillo propio. La distancia se mide desde el equipo (0) hasta el centro (largo).
const vertice = /* glsl */ `
  attribute vec2 dato;
  varying vec2 vD;
  void main() {
    vD = dato;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const fragmento = /* glsl */ `
  uniform float uT, uFase, uAlerta, uAviso, uOrden;
  uniform vec3 uCian, uAmbar, uAzul;
  varying vec2 vD;
  float cometa(float d) { return d > 0.0 ? exp(-d * 1.5) : exp(d * 12.0); }
  void main() {
    float n = abs(vD.y);
    float nucleo = 1.0 - smoothstep(0.12, 0.2, n);
    float halo = pow(1.0 - n, 3.0);
    float forma = nucleo + halo * 0.45;
    vec3 linea = mix(uCian, uAmbar, uAlerta);
    float viaje = pow(fract((vD.x - uT * 1.5) / 3.1 + uFase), 9.0);
    vec3 c = linea * (nucleo * 0.34 + halo * 0.12) + linea * viaje * forma;
    c += uAmbar * cometa(uAviso - vD.x) * forma * 2.2 * step(-1.0, uAviso);
    c += uAzul * cometa(vD.x - uOrden) * forma * 2.6 * step(-1.5, uOrden);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

function linea(puntos, fase) {
  const ruta = new CurvePath();
  const p = puntos.map(([x, z]) => new Vector3(x, 0.03, z));
  let desde = p[0];
  for (let i = 1; i < p.length; i++) {
    if (i === p.length - 1) {
      ruta.add(new LineCurve3(desde, p[i]));
      break;
    }
    const antes = p[i].clone().add(desde.clone().sub(p[i]).setLength(0.42));
    const despues = p[i].clone().add(p[i + 1].clone().sub(p[i]).setLength(0.42));
    ruta.add(new LineCurve3(desde, antes));
    ruta.add(new QuadraticBezierCurve3(antes, p[i], despues));
    desde = despues;
  }
  const largo = ruta.getLength();
  const N = 72;
  const pos = [];
  const dato = [];
  const indices = [];
  const lado = new Vector3();
  for (let i = 0; i <= N; i++) {
    const c = ruta.getPointAt(i / N);
    const t = ruta.getTangentAt(i / N);
    lado.set(-t.z, 0, t.x).multiplyScalar(0.2);
    pos.push(c.x + lado.x, c.y, c.z + lado.z, c.x - lado.x, c.y, c.z - lado.z);
    dato.push((i / N) * largo, 1, (i / N) * largo, -1);
    if (i < N) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("dato", new Float32BufferAttribute(dato, 2));
  geo.setIndex(indices);
  const malla = new Mesh(
    geo,
    new ShaderMaterial({
      vertexShader: vertice,
      fragmentShader: fragmento,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      uniforms: {
        uT: { value: 0 },
        uFase: { value: fase },
        uAlerta: { value: 0 },
        uAviso: { value: -9 },
        uOrden: { value: -9 },
        uCian: { value: new Color("#21c7d9") },
        uAmbar: { value: new Color("#ffab2e") },
        uAzul: { value: new Color("#7fb2ff") },
      },
    }),
  );
  return { malla, largo, u: malla.material.uniforms };
}

function losa(m) {
  const r = 1.1;
  const s = MITAD;
  const f = new Shape();
  f.moveTo(-s + r, -s).lineTo(s - r, -s).quadraticCurveTo(s, -s, s, -s + r).lineTo(s, s - r).quadraticCurveTo(s, s, s - r, s);
  f.lineTo(-s + r, s).quadraticCurveTo(-s, s, -s, s - r).lineTo(-s, -s + r).quadraticCurveTo(-s, -s, -s + r, -s);
  const geo = new ExtrudeGeometry(f, { depth: 0.42, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 20 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.48, 0);
  const malla = new Mesh(geo, [m.tapa, m.losa]);
  malla.receiveShadow = true;
  return malla;
}

export const MITAD = 5.6;
const CENTRO = [0.75, -0.3];

// Dónde va cada estación y por dónde pasa su línea de datos.
const PLANO = {
  agua: { crea: tanque, en: [-4.15, -2.05], ruta: [[-3.05, -2.1], [0.2, -2.1], [0.2, -1.1]] },
  tuberia: { crea: tuberia, en: [-4.15, -0.3], ruta: [[-2.8, -0.3], [-0.32, -0.3]] },
  riego: { crea: cultivo, en: [-2.9, 3.35], ruta: [[-0.7, 3.0], [0.2, 3.0], [0.2, 0.5]] },
  residuos: { crea: contenedores, en: [0.75, 4.55], ruta: [[0.75, 3.95], [0.75, 0.7]] },
  motor: { crea: motor, en: [3.35, 3.0], ruta: [[1.75, 2.6], [1.3, 2.6], [1.3, 0.5]] },
  bodega: { crea: bodega, en: [4.15, 0.1], ruta: [[3.25, -0.3], [1.82, -0.3]] },
  energia: { crea: energia, en: [3.1, -3.4], ruta: [[1.9, -2.1], [1.3, -2.1], [1.3, -1.1]] },
  aire: { crea: estacionAire, en: [0.75, -4.5], ruta: [[0.75, -3.95], [0.75, -1.3]] },
};

export function crearModelo(m, simbolo) {
  const mesa = new Group();
  mesa.add(losa(m));
  const nucleo = centro(m, simbolo);
  nucleo.grupo.position.set(CENTRO[0], 0, CENTRO[1]);
  mesa.add(nucleo.grupo);

  const estaciones = Object.entries(PLANO).map(([id, { crea, en, ruta }], i) => {
    const e = crea(m);
    e.id = id;
    e.grupo.position.set(en[0], 0, en[1]);
    e.grupo.traverse((x) => (x.userData.estacion = id));
    e.linea = linea(ruta, (i * 0.37) % 1);
    mesa.add(e.grupo, e.linea.malla);
    return e;
  });

  // Aro que aparece bajo la estación que levita.
  const aro = new Mesh(
    new RingGeometry(0.9, 1, 64),
    new MeshBasicMaterial({ color: "#21c7d9", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, toneMapped: false }),
  );
  aro.rotation.x = -Math.PI / 2;
  aro.position.y = 0.04;
  mesa.add(aro);
  return { mesa, nucleo, estaciones, aro };
}

// Gotas en vuelo: `origenes` son los puntos de salida; cada gota repite su arco.
export function crearGotas(m, cuantas, origenes, { alcance, subida, chorro = false }) {
  const malla = new InstancedMesh(new SphereGeometry(chorro ? 0.05 : 0.04, 6, 5), m.gota, cuantas);
  malla.frustumCulled = false;
  malla.visible = false;
  const matriz = new Matrix4();
  const g = 5.5;
  const datos = Array.from({ length: cuantas }, (_, i) => {
    const a = chorro ? (((i * 0.618) % 1) - 0.5) * 0.9 : i * 2.39996;
    const fuerza = chorro ? 0.75 + ((i * 0.37) % 1) * 0.35 : 0.35 + ((i * 0.618) % 1) * 0.65;
    return { o: origenes[i % origenes.length], dx: Math.cos(a) * alcance * fuerza, dz: Math.sin(a) * alcance * fuerza, fase: (i * 0.7548) % 1 };
  });
  return {
    malla,
    mover(t, intensidad) {
      malla.visible = intensidad > 0.02;
      if (!malla.visible) return;
      datos.forEach(({ o, dx, dz, fase }, i) => {
        const vuelo = (subida + Math.sqrt(subida * subida + 2 * g * o[1])) / g;
        const s = ((t * 0.9 + fase) % 1) * vuelo;
        const k = i / cuantas < intensidad ? 1 : 0;
        matriz.makeScale(k, k, k);
        matriz.setPosition(o[0] + dx * s, Math.max(o[1] + subida * s - 0.5 * g * s * s, 0.02), o[2] + dz * s);
        malla.setMatrixAt(i, matriz);
      });
      malla.instanceMatrix.needsUpdate = true;
    },
  };
}
