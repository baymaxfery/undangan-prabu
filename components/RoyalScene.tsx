import Image from 'next/image';

export default function RoyalScene({ names, date, font }: {
  names: string;
  date: string;
  font: string;
}) {
  return (
    <section className="royal-scene">
      <div className="royal-gates" aria-hidden="true">
        <div />
        <div />
      </div>
      <div className="overflow-hidden">
        <Image src="/pendopo.webp" alt="Pendopo Jawa saat senja"
          width={960} height={640} unoptimized
          loading="eager" className="w-full h-auto" />
      </div>
      <div className="relative px-6 py-9 text-center">
        <p className="text-[10px] uppercase tracking-[.32em]">Pernikahan</p>
        <h2 className={`${font} text-5xl leading-tight my-3`}>{names}</h2>
        <p className="font-serif-elegant text-xl">{date}</p>
        <span aria-hidden="true" className="block mt-5">────　◆　────</span>
      </div>
    </section>
  );
}
