// A darzi's measuring tape drawn across the page: centimetre ticks, a number every 10 cm, red every 50.
// With `marks`, it pins the example chair and door widths on the tape so the comparison is visible.
// Decorative: every number on it is repeated in text nearby.
const CM = 4; // drawing units per centimetre
const LENGTH = 500; // centimetres of tape drawn; the band is cropped to the screen width
const H = 44;

export default function Tape({ marks = false, className = "" }: { marks?: boolean; className?: string }) {
  const ticks = [];
  for (let cm = 0; cm <= LENGTH; cm++) {
    const x = cm * CM + 0.5;
    const ten = cm % 10 === 0;
    const five = cm % 5 === 0;
    const len = ten ? 16 : five ? 11 : 6;
    ticks.push(<path key={cm} d={`M${x} 0v${len}`} stroke={cm % 50 === 0 && cm > 0 ? "var(--signal)" : "var(--foreground)"} strokeWidth={ten ? 1.4 : 1} />);
    if (ten && cm > 0) {
      ticks.push(
        <text key={`n${cm}`} x={x} y={31} textAnchor="middle" fontSize="11" fontWeight="700" fill={cm % 50 === 0 ? "var(--signal)" : "var(--foreground)"} className="measure">
          {cm}
        </text>,
      );
    }
  }
  return (
    <svg viewBox={`0 0 ${LENGTH * CM} ${H}`} preserveAspectRatio="xMinYMin slice" className={`block h-11 w-full ${className}`} aria-hidden focusable="false">
      <rect width={LENGTH * CM} height={H} fill="var(--accent)" />
      {ticks}
      <path d={`M0 ${H - 0.5}H${LENGTH * CM}`} stroke="var(--foreground)" strokeOpacity="0.35" />
      {marks && (
        <g className="extend">
          <rect x={0} y={36} width={66 * CM} height={4} fill="var(--brand)" />
          <rect x={66 * CM} y={38} width={15 * CM} height={2} fill="var(--brand)" opacity="0.45" />
          <path d={`M${66 * CM} 0v${H}M${81 * CM} 0v${H}`} stroke="var(--brand)" strokeWidth="2" />
          <rect x={66 * CM - 46} y={2} width={45} height={14} rx={2} fill="var(--brand)" />
          <text x={66 * CM - 23.5} y={12.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff" className="measure">CHAIR</text>
          <rect x={81 * CM + 1} y={2} width={40} height={14} rx={2} fill="var(--brand)" />
          <text x={81 * CM + 21} y={12.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff" className="measure">DOOR</text>
        </g>
      )}
    </svg>
  );
}
