import './adat.css';

export default function AdatMotion({theme,mode='cover'}:{
  theme:string;
  mode?:'cover'|'petals'|'birds';
}) {
  return <span aria-hidden="true" className="adat-motion">
    {mode!=='petals' && theme==='musi' && <svg viewBox="0 0 200 48" className="musi-flight" fill="none" stroke="#672021" strokeWidth="2">
      {[0,1,2].map(i=><g key={i} transform={['translate(45 24)','translate(90 10) scale(.8)','translate(130 32) scale(.6)'][i]}>
        <path d="M-17 -5 Q-5 -8 0 3 Q6 -7 17 -5"/>
      </g>)}
    </svg>}
    {mode!=='birds' && Array.from({length:10},(_,i)=><span key={i} style={{
      left:(mode==='petals' ? [3,88,19,71,9,94,34,81,58,14][i] : i*37%94)+'%',animationDelay:-i*2.7+'s',animationDuration:(8+i%5)+'s'
    }}/>)}
  </span>;
}
