import Revelar from "./Revelar";

// Lo que va dentro de una solución, de abajo hacia arriba. Al llegar, las capas se separan y un dato las cruza.
const dibujos = [
  <g key="h">
    <rect x="66" y="66" width="68" height="68" rx="10" />
    {[78, 92, 108, 122].map((n) => (
      <path key={n} d={`M${n} 66 V 34 M${n} 134 V 166 M66 ${n} H 34 M134 ${n} H 166`} />
    ))}
    <circle cx="100" cy="100" r="12" className="capa-relleno" />
  </g>,
  <g key="c">
    {[22, 44, 66].map((r) => (
      <circle key={r} cx="100" cy="100" r={r} />
    ))}
    <circle cx="100" cy="100" r="7" className="capa-relleno" />
  </g>,
  <g key="s">
    <path d="M40 56 H 104 M40 78 H 146 M58 100 H 132 M58 122 H 160 M40 144 H 90" />
  </g>,
  <g key="a">
    <path d="M58 60 H 122 q 18 0 18 18 V 122 q 0 18 -18 18 H 78 q -18 0 -18 -18 V 96 M46 108 L 60 92 L 74 108" />
    <circle cx="46" cy="60" r="11" className="capa-relleno" />
  </g>,
  <g key="d">
    <path d="M40 146 L 74 106 L 102 124 L 160 54" />
    {[[40, 146], [74, 106], [102, 124], [160, 54]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="8" className="capa-relleno" />
    ))}
  </g>,
];

export default function Capas({ nombres, pie }) {
  return (
    <Revelar as="figure" className="capas">
      <div className="capas-marco">
        <div className="capas-3d" aria-hidden="true">
          {dibujos.map((d, i) => (
            <div key={i} className="capa" style={{ "--i": i }}>
              <svg viewBox="0 0 200 200">{d}</svg>
            </div>
          ))}
          <span className="capas-dato" />
        </div>
        <ol className="capas-nombres" reversed>
          {nombres.map((n, i) => (
            <li key={n} style={{ "--i": i }}>
              {n}
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-8 max-w-md leading-relaxed text-texto-2">{pie}</figcaption>
    </Revelar>
  );
}
