// The nineu mark: a 3x3 pixel grid whose ninth pixel has escaped onto an
// orbit — an idea leaving the grid to become real. Generated geometry; edit
// via the design notes in README if the mark ever changes.
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 114 114"
      role="img"
      aria-label="nineu logo"
    >
      <ellipse className="logo-orbit" cx="57" cy="57" rx="48.16" ry="21.28" transform="rotate(-36 57 57)" fill="none" stroke="rgba(153,218,255,0.35)" strokeWidth="1.44" strokeDasharray="6.08 4.8"/><rect x="29" y="29" width="16" height="16" fill="#70e5ff"/><rect x="49" y="29" width="16" height="16" fill="#63c6ff"/><rect x="29" y="49" width="16" height="16" fill="#63c6ff"/><rect x="49" y="49" width="16" height="16" fill="#588cff"/><rect x="69" y="49" width="16" height="16" fill="#6d7fff"/><rect x="29" y="69" width="16" height="16" fill="#58a8ff"/><rect x="49" y="69" width="16" height="16" fill="#6d7fff"/><rect x="69" y="69" width="16" height="16" fill="#8b73ff"/><rect x="69.96" y="29.96" width="14.08" height="14.08" fill="none" stroke="#70e5ff" strokeOpacity="0.4" strokeWidth="1.12" strokeDasharray="3.2 2.56"/><rect className="logo-trail" x="94.24022023274941" y="27.06263221872815" width="3.8688000000000002" height="3.8688000000000002" fill="#70e5ff" opacity="0.4"/><rect className="logo-trail" x="96.15353778647601" y="30.723026866931765" width="2.7776" height="2.7776" fill="#70e5ff" opacity="0.25000000000000006"/><rect className="logo-trail" x="97.06856843159466" y="34.99625093678252" width="1.6864" height="1.6864" fill="#70e5ff" opacity="0.10000000000000009"/><rect className="logo-sat-glow" x="83.92229351578196" y="16.651763573821242" width="19.84" height="19.84" fill="#70e5ff" opacity="0.18"/><rect className="logo-sat" x="88.88229351578197" y="21.611763573821243" width="9.92" height="9.92" fill="#eafcff"/>
    </svg>
  );
}
