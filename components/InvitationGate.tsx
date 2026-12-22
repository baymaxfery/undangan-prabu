import './gate.css';

function Filigree() {
  return <svg className="gate-filigree" viewBox="0 0 160 168" fill="none" stroke="currentColor" aria-hidden="true">
    {[0,1].map(i=><g key={i} transform={i?'translate(160 0) scale(-1 1)':undefined}>
      <path d="M4 158V77Q4 46 36 46Q58 46 80 5M10 158V80Q10 53 36 53Q60 53 80 17" />
      <path d="M4 55Q24 25 43 35Q72 15 42 7Q18 5 22 21Q28 33 37 21Q39 13 31 17M4 6Q6 27 18 32Q1 33 4 6Z"/>
      <path d="M80 42Q60 67 31 64Q10 67 19 87Q30 100 40 83Q44 73 32 74Q24 79 31 84M18 96Q24 118 49 96Q72 72 80 79"/>
      <path d="M80 110Q72 95 51 103Q60 112 80 110ZM80 87Q65 71 80 56" />
      <path fill="currentColor" d="M80 20L74 35L80 41ZM14 126L19 138L14 150L10 138ZM46 62Q46 88 69 60Q55 70 46 62Z"/>
      <circle cx="13" cy="45" r="2"/><circle cx="60" cy="28" r="2"/>
    </g>)}
  </svg>;
}

export default function InvitationGate(){
  return <div className="invitation-gate" aria-hidden="true">
    {['left','right'].map(side=><div className="gate-wing" key={side}>
      <div className="gate-frame"><Filigree/><span className="gate-motif"/><Filigree/></div>
      <span className="gate-handle"/>
    </div>)}
  </div>
}
