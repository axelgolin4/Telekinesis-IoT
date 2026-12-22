// Una ilustración por solución. En reposo muestran el final de su historia; al abrirse la cuentan una vez.
// No llevan cifras: explican qué se detecta, no resultados de un cliente.

const Lienzo = ({ children }) => (
  <svg viewBox="0 0 640 400" className="instrumento h-full w-full" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const Sensor = ({ x, y, ambar = false }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="15" className={ambar ? "i-halo i-halo-ambar" : "i-halo"} />
    <circle r="5.5" fill={ambar ? "#ffb648" : "#21c7d9"} />
  </g>
);
const onda = `M0 0 ${Array.from({ length: 8 }, (_, i) => `q 30 ${i % 2 ? 14 : -14} 60 0`).join(" ")} V 300 H 0 Z`;

function Agua() {
  return (
    <Lienzo>
      <clipPath id="i-tanque">
        <rect x="200" y="78" width="240" height="256" rx="28" />
      </clipPath>
      <g clipPath="url(#i-tanque)">
        <g className="i-sube-agua">
          <g transform="translate(200 176)">
            <path d={onda} fill="#0f55d6" className="i-ola i-ola-lenta" />
          </g>
          <g transform="translate(200 184)">
            <path d={onda} fill="#2f8bff" className="i-ola" />
          </g>
        </g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${298 - i * 16} ${112 + i * 18} q ${22 + i * 16} ${12 + i * 5} ${44 + i * 32} 0`} className="i-linea i-eco" style={{ "--i": i }} />
        ))}
      </g>
      <rect x="200" y="78" width="240" height="256" rx="28" fill="none" stroke="#d6e1f2" strokeWidth="4" />
      <rect x="286" y="54" width="68" height="28" rx="8" fill="#d6e1f2" />
      <circle cx="320" cy="68" r="5" fill="#21c7d9" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M456 ${118 + i * 44} h ${i % 2 ? 12 : 22}`} className="i-tenue" />
      ))}
      <g className="i-sube-agua">
        <path d="M492 184 l 16 -10 v 20 z" fill="#21c7d9" />
        <path d="M508 184 h 56" className="i-linea" />
      </g>
      <path d="M200 300 H 60" stroke="#93a9cc" strokeWidth="16" strokeLinecap="round" />
      <path d="M66 300 H 200" className="i-linea i-fluye" />
    </Lienzo>
  );
}

function Fuga() {
  return (
    <Lienzo>
      <path d="M40 128 H 600" stroke="#93a9cc" strokeWidth="38" />
      {[150, 440].map((x) => (
        <rect key={x} x={x} y="98" width="20" height="60" rx="5" fill="#d6e1f2" />
      ))}
      <path d="M288 147 l 8 -14 l 7 9 l 9 -16" fill="none" stroke="#101d35" strokeWidth="4" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <path key={i} d="M298 156 q -9 14 0 20 q 9 -6 0 -20" fill="#57a5ff" className="i-gota" style={{ "--i": i }} />
      ))}
      <ellipse cx="298" cy="326" rx="104" ry="15" fill="#2f8bff" className="i-charco" />
      <rect x="258" y="298" width="80" height="24" rx="10" fill="#d6e1f2" />
      <g transform="translate(298 310)">
        {[0, 1].map((i) => (
          <ellipse key={i} rx="70" ry="26" className="i-aviso" style={{ "--i": i }} />
        ))}
        <circle r="5.5" fill="#ffb648" />
      </g>
      <path d="M344 310 H 430 q 14 0 14 -14 V 262 q 0 -14 14 -14 H 494" className="i-linea i-fluye" />
      <rect x="496" y="184" width="82" height="152" rx="16" fill="#101d35" stroke="#d6e1f2" strokeWidth="4" />
      <g className="i-salta">
        <rect x="507" y="206" width="60" height="44" rx="9" fill="#ffb648" />
        <path d="M537 216 v 14 m 0 7 v 1" stroke="#101d35" strokeWidth="5" strokeLinecap="round" />
      </g>
      <path d="M512 270 h 50 m -50 16 h 34" className="i-tenue" />
    </Lienzo>
  );
}

function Riego() {
  const matas = [96, 196, 296, 396];
  return (
    <Lienzo>
      <clipPath id="i-suelo">
        <rect x="40" y="246" width="560" height="112" rx="16" />
      </clipPath>
      <g clipPath="url(#i-suelo)">
        <rect x="40" y="246" width="560" height="112" fill="#2f4670" />
        {matas.map((x, i) => (
          <ellipse key={x} cx={x + 14} cy="246" rx="78" ry="84" fill="#1769ff" fillOpacity="0.55" className="i-moja" style={{ "--i": i }} />
        ))}
      </g>
      <path d="M40 226 H 520" stroke="#93a9cc" strokeWidth="9" strokeLinecap="round" />
      {matas.map((x, i) => (
        <g key={x} style={{ "--i": i }}>
          <path d="M0 0 q -5 9 0 13 q 5 -4 0 -13" transform={`translate(${x + 14} 232)`} fill="#8fd0ff" className="i-gotea" />
          <g transform={`translate(${x + 14} 246)`}>
            <g className="i-crece">
              <path d="M0 0 C -4 -40 2 -76 0 -112" fill="none" stroke="#1fd1a5" strokeWidth="6" strokeLinecap="round" />
              <path d="M0 -34 C -34 -38 -48 -62 -50 -84 C -22 -82 -4 -64 0 -34" fill="#1fd1a5" />
              <path d="M0 -58 C 32 -62 44 -84 46 -106 C 20 -104 4 -86 0 -58" fill="#17b18c" />
              <path d="M0 -96 C -16 -104 -20 -122 -14 -138 C 4 -128 6 -112 0 -96" fill="#1fd1a5" />
            </g>
          </g>
        </g>
      ))}
      <path d="M540 176 V 312" stroke="#d6e1f2" strokeWidth="12" strokeLinecap="round" />
      <rect x="514" y="136" width="52" height="50" rx="12" fill="#d6e1f2" />
      <Sensor x={540} y={161} />
      {[0, 1].map((i) => (
        <path key={i} d={`M${524 - i * 12} ${118 - i * 14} q ${16 + i * 12} ${-14 - i * 5} ${32 + i * 24} 0`} className="i-linea i-eco" style={{ "--i": 1 - i }} />
      ))}
    </Lienzo>
  );
}

const dientes = Array.from({ length: 12 }, (_, i) => i * 30);
const traza = Array.from({ length: 121 }, (_, i) => {
  const f = i / 120;
  return `${i ? "L" : "M"}${(268 + f * 214).toFixed(1)} ${(224 + Math.sin(i * 0.72) * (9 + f * f * 86)).toFixed(1)}`;
}).join(" ");
function Predictivo() {
  return (
    <Lienzo>
      <g transform="translate(138 212)">
        <g className="i-gira">
          {dientes.map((a) => (
            <rect key={a} x="-11" y="-84" width="22" height="26" rx="4" fill="#d6e1f2" transform={`rotate(${a})`} />
          ))}
          <circle r="66" fill="#d6e1f2" />
          <circle r="44" fill="#16284a" />
          {[0, 60, 120].map((a) => (
            <rect key={a} x="-50" y="-6" width="100" height="12" fill="#d6e1f2" transform={`rotate(${a})`} />
          ))}
          <circle r="17" fill="#93a9cc" />
        </g>
      </g>
      <path d="M268 224 H 600" className="i-tenue" />
      <path d="M268 142 H 600" stroke="#ffb648" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
      <path d={traza} pathLength="1" className="i-linea i-traza" />
      <path d="M484 214 C 520 190 540 130 572 72" stroke="#93a9cc" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" fill="none" className="i-despues" />
      <path d="M560 60 l 24 24 m 0 -24 l -24 24" stroke="#93a9cc" strokeWidth="5" strokeLinecap="round" className="i-despues" />
      <g className="i-despues">
        <g transform="translate(470 142)">
          <circle r="24" className="i-halo i-halo-ambar" />
          <circle r="9" fill="#ffb648" />
        </g>
      </g>
    </Lienzo>
  );
}

const consumo = [22, 20, 58, 64, 60, 30, 46, 72, 104, 128, 140, 134, 120, 132, 144, 138, 116, 92, 70, 52, 38, 30, 26, 24];
function Energia() {
  return (
    <Lienzo>
      <path d="M52 322 H 588" className="i-tenue" />
      {consumo.map((h, i) => {
        const raro = i >= 2 && i <= 4;
        return (
          <rect
            key={i}
            x={56 + i * 22.2}
            y={322 - h * 1.55}
            width="13"
            height={h * 1.55}
            rx="4"
            fill={raro ? "#ffb648" : i > 7 && i < 17 ? "#2f8bff" : "#3f6db8"}
            className="i-barra"
            style={{ "--i": i }}
          />
        );
      })}
      <path d="M56 276 H 178 C 210 276 214 96 262 92 H 420 C 470 96 476 270 520 276 H 588" className="i-linea" strokeDasharray="2 10" />
      <g className="i-despues">
        <g transform="translate(129 190)">
          <circle r="22" className="i-halo i-halo-ambar" />
          <path d="M3 -13 L -8 3 H 0 L -3 14 L 9 -3 H 1 Z" fill="#ffb648" />
        </g>
      </g>
    </Lienzo>
  );
}

const hato = [
  [214, 160, 26, 10], [286, 214, -18, 16], [352, 150, 20, -12], [246, 270, 24, -8], [398, 238, -22, -14], [330, 292, 14, -18],
];
function Ganado() {
  return (
    <Lienzo>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M-20 ${96 + i * 82} C 120 ${30 + i * 82} 210 ${150 + i * 74} 340 ${92 + i * 80} S 560 ${40 + i * 92} 680 ${110 + i * 76}`}
          className="i-tenue"
          opacity="0.6"
        />
      ))}
      <path
        d="M128 118 L 300 74 L 470 116 L 492 270 L 338 346 L 156 304 Z"
        fill="#21c7d9"
        fillOpacity="0.07"
        stroke="#21c7d9"
        strokeWidth="3.5"
        strokeDasharray="12 9"
        strokeLinejoin="round"
      />
      {[[128, 118], [300, 74], [470, 116], [492, 270], [338, 346], [156, 304]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6.5" fill="#d6e1f2" />
      ))}
      {hato.map(([x, y, dx, dy], i) => (
        <g key={i} className="i-pasea" style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, "--i": i }}>
          <circle cx={x} cy={y} r="13" fill="#d6e1f2" />
          <circle cx={x} cy={y} r="4.5" fill="#1769ff" />
        </g>
      ))}
      <path d="M432 190 C 470 176 510 178 548 192" stroke="#ffb648" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" fill="none" className="i-despues" />
      <g className="i-sale">
        <g transform="translate(560 198)">
          <circle r="28" className="i-halo i-halo-ambar" />
          <circle r="13" fill="#d6e1f2" />
          <circle r="4.5" fill="#ffb648" />
        </g>
      </g>
    </Lienzo>
  );
}

const botes = [
  [112, 108, 0.88], [272, 108, 0.24], [446, 108, 0.94], [112, 286, 0.32], [272, 286, 0.82], [446, 286, 0.18],
];
function Residuos() {
  return (
    <Lienzo>
      {[196, 374].map((y) => (
        <path key={y} d={`M20 ${y} H 620`} stroke="#1f355e" strokeWidth="22" />
      ))}
      {[192, 366, 548].map((x) => (
        <path key={x} d={`M${x} 20 V 396`} stroke="#1f355e" strokeWidth="22" />
      ))}
      <path d="M20 196 H 540 q 8 0 8 8 V 366 q 0 8 -8 8 H 20" pathLength="1" className="i-linea i-traza" strokeWidth="5" />
      {botes.map(([x, y, n], i) => {
        const lleno = n > 0.7;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-32" y="-34" width="64" height="70" rx="10" fill="#16284a" stroke={lleno ? "#21c7d9" : "#93a9cc"} strokeWidth="4" />
            <rect x="-24" y={28 - n * 54} width="48" height={n * 54} rx="4" fill={lleno ? "#21c7d9" : "#52709f"} className="i-barra" style={{ "--i": i * 2 }} />
            <rect x="-38" y="-48" width="76" height="13" rx="6" fill="#d6e1f2" />
          </g>
        );
      })}
      <g className="i-camion">
        <rect x="-2" y="-15" width="42" height="30" rx="6" fill="#d6e1f2" />
        <rect x="42" y="-11" width="18" height="24" rx="6" fill="#2f8bff" />
      </g>
    </Lienzo>
  );
}

const motas = Array.from({ length: 34 }, (_, i) => ({
  x: 84 + ((i * 0.618) % 1) * 400,
  y: 84 + ((i * 0.755) % 1) * 226,
  r: 3 + ((i * 0.37) % 1) * 5,
  queda: i % 3 === 0,
}));
function Aire() {
  return (
    <Lienzo>
      <rect x="44" y="48" width="552" height="304" rx="22" fill="none" stroke="#d6e1f2" strokeWidth="4" />
      {motas.map(({ x, y, r, queda }, i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={queda ? "#7f98c0" : "#ffb648"} className={queda ? "i-flota" : "i-flota i-limpia"} style={{ "--i": i }} />
      ))}
      <g transform="translate(560 200)">
        <rect x="-20" y="-68" width="40" height="136" rx="10" fill="#d6e1f2" />
        {[-42, -21, 0, 21, 42].map((y) => (
          <path key={y} d={`M-10 ${y} H 10`} stroke="#16284a" strokeWidth="5" strokeLinecap="round" />
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${360 + i * 14} ${158 + i * 42} q 36 -20 72 0 t 82 0`} className="i-linea i-fluye" opacity="0.75" />
      ))}
      <rect x="284" y="30" width="72" height="36" rx="11" fill="#d6e1f2" />
      <Sensor x={320} y={48} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${298 - i * 18} ${86 + i * 18} q ${22 + i * 18} ${13 + i * 5} ${44 + i * 36} 0`} className="i-linea i-eco" style={{ "--i": i }} />
      ))}
    </Lienzo>
  );
}

export const instrumentos = {
  "smart-water": Agua,
  "leak-detection": Fuga,
  "smart-irrigation": Riego,
  "predictive-maintenance": Predictivo,
  "smart-energy": Energia,
  "smart-livestock": Ganado,
  "smart-waste": Residuos,
  "air-quality": Aire,
};
