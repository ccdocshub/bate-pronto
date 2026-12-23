import type { Art as ArtT, Slide } from "@/lib/types";

/* Artes de exemplo desenhadas em SVG: sem banco de imagens e sem peso na demo. */
function Shapes({ kind, bg, fg, accent }: ArtT) {
  switch (kind) {
    case "sun": return <>
      <circle cx="200" cy="330" r="120" fill={accent} />
      {Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 12; return <line key={i} x1={200 + 140 * Math.cos(a)} y1={330 + 140 * Math.sin(a)} x2={200 + 178 * Math.cos(a)} y2={330 + 178 * Math.sin(a)} stroke={fg} strokeWidth="9" strokeLinecap="round" />; })}
      <rect y="330" width="400" height="170" fill={fg} />
      <path d="M0 372h400M0 414h400M0 456h400" stroke={bg} strokeWidth="5" />
    </>;
    case "mountain": return <>
      <circle cx="285" cy="215" r="58" fill={accent} />
      <path d="M-20 400 110 220l70 95 60-70 190 200v80H-20z" fill={fg} />
      <path d="M-20 430c90-50 150-30 220 0s150 40 220-10v100H-20z" fill={bg} />
      <path d="M-20 465c90-50 150-30 220 0s150 40 220-10v60H-20z" fill={accent} />
    </>;
    case "beans": return <>
      {[[95, 270, -25], [215, 245, 30], [320, 320, -10], [150, 385, 50], [270, 430, -40], [48, 440, 15], [375, 445, 60]].map(([x, y, r], i) =>
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="42" ry="60" fill={i % 3 === 1 ? accent : fg} /><path d="M0-58C-22-22 22 22 0 58" fill="none" stroke={bg} strokeWidth="7" /></g>)}
    </>;
    case "cup": return <>
      <circle cx="200" cy="335" r="160" fill={accent} />
      <rect x="308" y="318" width="92" height="34" rx="17" fill={fg} />
      <circle cx="200" cy="335" r="118" fill={fg} />
      <circle cx="200" cy="335" r="99" fill="#7A4526" />
      <path d="M200 408c-66-42-78-74-64-98 14-23 47-22 64 6 17-28 50-29 64-6 14 24 2 56-64 98z" fill="#F6E7D0" />
      <path d="M200 384c-42-28-50-48-41-63 9-14 30-14 41 5 11-19 32-19 41-5 9 15 1 35-41 63z" fill="none" stroke="#7A4526" strokeWidth="7" />
    </>;
    case "plate": return <>
      <circle cx="150" cy="385" r="140" fill={accent} /><circle cx="150" cy="385" r="98" fill={bg} />
      <path d="M88 400c0-50 28-76 62-76s62 26 62 76c0 14-124 14-124 0z" fill={fg} />
      <path d="M118 345l12 24M150 338v26M182 345l-12 24" stroke={bg} strokeWidth="7" strokeLinecap="round" />
      <circle cx="322" cy="265" r="58" fill={fg} /><circle cx="322" cy="265" r="41" fill="#7A4526" />
      <circle cx="342" cy="425" r="42" fill={fg} /><circle cx="342" cy="425" r="28" fill="#7A4526" />
    </>;
    case "dripper": return <>
      <path d="M95 215h210l-62 112h-86z" fill={fg} /><path d="M118 215h164l-14 25H132z" fill={accent} />
      <rect x="128" y="325" width="144" height="14" rx="7" fill={fg} />
      <path d="M145 345h110l34 92c5 16-4 28-20 28H131c-16 0-25-12-20-28z" fill={fg} opacity=".22" />
      <path d="M126 400h148l15 38c5 15-4 27-20 27H131c-16 0-25-12-20-27z" fill={accent} />
      <path d="M200 340v55" stroke={accent} strokeWidth="6" />
    </>;
    case "press": return <>
      <rect x="194" y="195" width="12" height="80" fill={fg} /><circle cx="200" cy="192" r="17" fill={accent} />
      <rect x="112" y="268" width="176" height="22" rx="8" fill={fg} />
      <rect x="124" y="290" width="152" height="172" fill={fg} opacity=".2" /><rect x="124" y="355" width="152" height="107" fill={fg} />
      <path d="M288 305h32c20 0 28 12 28 30v62c0 18-8 30-28 30h-32" fill="none" stroke={accent} strokeWidth="18" />
      <rect x="112" y="458" width="176" height="14" rx="7" fill={accent} />
    </>;
    case "moka": return <>
      <path d="M140 235h120l16 105H124z" fill={fg} /><path d="M140 235l-30 20 18 24z" fill={fg} />
      <rect x="126" y="340" width="148" height="18" fill={accent} /><path d="M126 358h148l20 108H106z" fill={fg} />
      <path d="M200 235v-22" stroke={fg} strokeWidth="10" /><circle cx="200" cy="205" r="13" fill={accent} />
      <path d="M262 250h58v100" fill="none" stroke={accent} strokeWidth="20" strokeLinejoin="round" />
      <path d="M170 240l-10 98M230 240l10 98M165 362l-14 100M235 362l14 100" stroke={bg} strokeWidth="4" opacity=".5" />
    </>;
    case "jar": return <>
      <rect x="125" y="210" width="150" height="38" rx="8" fill={accent} />
      <rect x="108" y="256" width="184" height="212" rx="30" fill={fg} opacity=".18" /><path d="M108 330h184v108a30 30 0 0 1-30 30H138a30 30 0 0 1-30-30z" fill={fg} />
      {[[145, 370], [195, 395], [250, 365], [150, 430], [245, 432], [200, 348]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}><ellipse rx="14" ry="20" fill={bg} /><path d="M0-19C-7-7 7 7 0 19" stroke={fg} strokeWidth="3" fill="none" /></g>)}
    </>;
    case "roast": return <>
      <circle cx="200" cy="345" r="138" fill={fg} /><circle cx="200" cy="345" r="106" fill={accent} />
      <path d="M200 345L200 240M200 345l91 53M200 345l-91 53" stroke={fg} strokeWidth="12" />
      {[[160, 300], [245, 300], [200, 410], [150, 355], [255, 355], [225, 385]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="12" ry="17" transform={`rotate(${i * 50} ${x} ${y})`} fill={bg} />)}
      <rect x="190" y="478" width="20" height="30" fill={fg} />
    </>;
    case "bag": return <>
      <path d="M110 215h180l14 258H96z" fill={fg} /><path d="M110 215h180l3 48H107z" fill={accent} />
      <circle cx="200" cy="365" r="56" fill={bg} /><g transform="translate(200 365) rotate(25)"><ellipse rx="24" ry="35" fill={fg} /><path d="M0-34C-13-13 13 13 0 34" stroke={bg} strokeWidth="5" fill="none" /></g>
    </>;
    case "chair": return <>
      <rect y="440" width="400" height="60" fill={accent} />
      <path d="M130 190l-14 270M262 190l18 270M118 345h150M124 345l40 115M268 345l-36 115" stroke={fg} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d="M126 190h140l4 70H122z" fill={fg} /><path d="M112 335h164l10 26H104z" fill={accent} />
    </>;
    case "lamp": return <>
      <path d="M90 470V290c0-120 170-120 170-10" stroke={fg} strokeWidth="11" fill="none" /><rect x="45" y="462" width="90" height="16" rx="8" fill={fg} />
      <path d="M205 340a55 55 0 0 1 110 0z" fill={accent} /><path d="M205 340h110l55 160H150z" fill={accent} opacity=".28" />
    </>;
    default: return <>
      <circle cx="400" cy="500" r="150" fill={accent} /><circle cx="400" cy="500" r="82" fill={bg} />
    </>;
  }
}

function ArtSvg({ art, className }: { art: ArtT; className?: string }) {
  const big = art.kind === "type", longest = Math.max(...art.lines.map((l) => l.length), 1);
  const size = big ? Math.min(92, 610 / longest) : Math.min(62, 610 / longest);
  // No desenho, a primeira linha é o título e a segunda, menor, o complemento.
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={art.lines.join(" ")}>
      <rect x="-200" y="-200" width="800" height="900" fill={art.bg} />
      <Shapes {...art} />
      <g fill={art.fg} style={{ fontFamily: "'Schibsted Grotesk Variable', sans-serif", letterSpacing: "-.045em" }}>
        {art.lines.map((l, i) => big
          ? <text key={i} x="34" y={52 + size * 0.75 + i * size * 0.98} fontSize={size} fontWeight="800">{l}</text>
          : <text key={i} x="34" y={i ? 48 + size * 0.75 + 44 : 48 + size * 0.75} fontSize={i ? 32 : size} fontWeight={i ? 600 : 800} style={i ? { letterSpacing: "-.02em" } : undefined}>{l}</text>)}
      </g>
    </svg>
  );
}

export function SlideView({ slide, className = "", alt = "" }: { slide?: Slide; className?: string; alt?: string }) {
  if (slide?.src) return <img src={slide.src} alt={alt} className={`object-cover ${className}`} draggable={false} />;
  if (slide?.art) return <ArtSvg art={slide.art} className={className} />;
  return <div className={`bg-line ${className}`} />;
}
