import Image from 'next/image';
import './royal.css';

function Jasmine() {
  return (
    <svg width="62" height="202" viewBox="0 0 62 202" fill="none">
      {[172, 109, 67].map((height, i) => (
        <g key={height} transform={`translate(${10 + i * 20} 0)`} className="strand">
          <path d={`M0 0V${height}`} stroke="#d1aa67" />
          {Array.from({length: Math.floor(height / 10)}, (_, j) => (
            <g key={j} transform={`translate(0 ${j*10})`}>
              <ellipse rx="2.7" ry="5" fill="#ffeebf" transform="rotate(34) translate(0 4)" />
              <ellipse rx="2.7" ry="5" fill="#e6c884" transform="rotate(-34) translate(0 4)" />
              <circle r="1.7" fill="#fff8db" />
            </g>
          ))}
          <g transform={`translate(0 ${height})`}>
            {[0,72,144,216,288].map(a => <ellipse key={a} rx="3.4" ry="6" fill="#fff2cf"
              transform={`rotate(${a}) translate(0 4)`} />)}
            <circle r="3" fill="#d49b38" />
            <path d="M0 11Q-6 19 0 23Q6 19 0 11" fill="#f4bc57" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function RoyalAtmosphere() {
  return (
    <div className="royal-air" aria-hidden="true">
      <div className="garland"><Jasmine /></div>
      <div className="garland right"><Jasmine /></div>
      {Array.from({length: 18}, (_, i) => (
        <i key={i} style={{ left: (i * 37 % 96 + 2) + '%', top: (i * 53 % 86 + 12) + '%',
          animationDelay: -i * 1.73 + 's', animationDuration: (5 + i % 6) + 's' }} />
      ))}
    </div>
  );
}

export default function RoyalScene({ names, date, font }: {
  names: string;
  date: string;
  font: string;
}) {
  return (
    <section className="royal-scene">
      <div className="royal-gates" aria-hidden="true"><div /><div /></div>
      <div className="royal-stage">
        <div className="pendopo">
          <div className="lanterns">
            <Image src="/pendopo.webp" alt="Pendopo Jawa saat senja"
              width={960} height={640} unoptimized loading="eager" className="w-full h-auto" />
            <div className="twilight" />
            <i /><i /><i />
          </div>
          <RoyalAtmosphere />
        </div>
        <div className="relative px-6 pb-8 text-center">
          <p className="text-[10px] uppercase tracking-[.32em]">Pernikahan</p>
          <h2 className={`${font} text-5xl leading-tight my-3`}>{names}</h2>
          <p className="font-serif-elegant text-xl">{date}</p>
          <span aria-hidden="true" className="block mt-5">────　◆　────</span>
        </div>
      </div>
    </section>
  );
}
