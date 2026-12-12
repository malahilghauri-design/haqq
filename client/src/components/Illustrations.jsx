// Hand-drawn flat-style illustrations of girls for Haqq.
// Each girl is drawn in SVG with soft pastel gradients, a blush, a smile,
// blinking eyes and gentle floating motion. No external images.

function Face() {
  return (
    <g>
      {/* neck */}
      <rect x="151" y="142" width="18" height="22" rx="8" fill="#EFB98A" />
      {/* face */}
      <circle cx="160" cy="116" r="34" fill="#F7C9A0" />
      {/* fringe */}
      <path
        d="M126,118 C128,92 142,82 160,82 C178,82 192,92 194,118 C186,104 176,100 168,102 C164,108 156,108 152,102 C144,100 134,104 126,118 Z"
        fill="#2E2230"
      />
      {/* blinking eyes */}
      <g className="illus-eyes">
        <ellipse cx="147" cy="120" rx="4.5" ry="6" fill="#2E2230" />
        <ellipse cx="173" cy="120" rx="4.5" ry="6" fill="#2E2230" />
        <circle cx="148.5" cy="118" r="1.5" fill="#FFFFFF" />
        <circle cx="174.5" cy="118" r="1.5" fill="#FFFFFF" />
      </g>
      {/* brows */}
      <path d="M141,108 Q147,105 153,108" stroke="#2E2230" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M167,108 Q173,105 179,108" stroke="#2E2230" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* smile and blush */}
      <path d="M152,136 Q160,143 168,136" stroke="#C05A7A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="138" cy="131" r="5.5" fill="#F6A8C0" opacity="0.75" />
      <circle cx="182" cy="131" r="5.5" fill="#F6A8C0" opacity="0.75" />
    </g>
  );
}

function Sparkle({ x, y, s = 1, color = "#E85D9B", delay = "0s" }) {
  return (
    <path
      className="illus-twinkle"
      style={{ animationDelay: delay }}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0,-9 L2.2,-2.2 L9,0 L2.2,2.2 L0,9 L-2.2,2.2 L-9,0 L-2.2,-2.2 Z"
      fill={color}
    />
  );
}

function Heart({ x, y, s = 1, color = "#E85D9B", delay = "0s" }) {
  return (
    <path
      className="illus-float"
      style={{ animationDelay: delay }}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M10,17 C4,12 0,8 0,4 C0,1 2,0 4,0 C6,0 9,2 10,4 C11,2 14,0 16,0 C18,0 20,1 20,4 C20,8 16,12 10,17 Z"
      fill={color}
    />
  );
}

function Arch({ id, from, to }) {
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d="M48,300 L48,150 A112,112 0 0 1 272,150 L272,300 Z" fill={`url(#${id})`} />
      <ellipse cx="160" cy="288" rx="78" ry="9" fill="#5B2A4A" opacity="0.08" />
    </g>
  );
}

export function GraduateGirl() {
  return (
    <svg className="illus" viewBox="0 0 320 300" role="img" aria-label="A girl in a graduation cap holding a book">
      <Arch id="gradEdu" from="#F1EBFD" to="#E0D4F8" />
      <g className="illus-float">
        {/* back hair */}
        <path d="M122,118 C118,180 124,210 132,216 L188,216 C196,210 202,180 198,118 C198,82 180,76 160,76 C140,76 122,82 122,118 Z" fill="#2E2230" />
        {/* gown */}
        <path d="M160,168 C140,168 128,178 126,196 L122,300 L198,300 L194,196 C192,178 180,168 160,168 Z" fill="#6D2B4E" />
        {/* collar and stole */}
        <path d="M148,170 L160,182 L172,170 L172,164 L148,164 Z" fill="#FFF3F8" />
        <path d="M140,176 L160,222 L150,228 L132,184 Z" fill="#E85D9B" />
        <path d="M180,176 L160,222 L170,228 L188,184 Z" fill="#E85D9B" />
        {/* arms holding a book */}
        <path d="M132,200 Q128,232 148,238" stroke="#6D2B4E" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M188,200 Q192,232 172,238" stroke="#6D2B4E" strokeWidth="11" fill="none" strokeLinecap="round" />
        <rect x="138" y="224" width="44" height="30" rx="4" fill="#E9E4F8" stroke="#7C6BB5" strokeWidth="2" />
        <line x1="160" y1="224" x2="160" y2="254" stroke="#7C6BB5" strokeWidth="2" />
        <line x1="146" y1="232" x2="154" y2="232" stroke="#B9A8E0" strokeWidth="2" strokeLinecap="round" />
        <line x1="146" y1="240" x2="154" y2="240" stroke="#B9A8E0" strokeWidth="2" strokeLinecap="round" />
        <line x1="166" y1="232" x2="174" y2="232" stroke="#B9A8E0" strokeWidth="2" strokeLinecap="round" />
        <line x1="166" y1="240" x2="174" y2="240" stroke="#B9A8E0" strokeWidth="2" strokeLinecap="round" />
        <Face />
        {/* graduation cap */}
        <path d="M138,84 Q160,70 182,84 L182,92 Q160,104 138,92 Z" fill="#6D2B4E" />
        <polygon points="160,48 222,76 160,104 98,76" fill="#5B2A4A" />
        <circle cx="160" cy="76" r="3.5" fill="#E85D9B" />
        <line x1="216" y1="78" x2="222" y2="112" stroke="#E85D9B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="222" cy="116" r="4.5" fill="#E85D9B" />
      </g>
      {/* floating bits */}
      <g className="illus-float-slow">
        <rect x="58" y="168" width="28" height="19" rx="3" fill="#F6A8C0" transform="rotate(-12 72 178)" />
        <line x1="64" y1="175" x2="80" y2="175" stroke="#FFF" strokeWidth="2" transform="rotate(-12 72 178)" />
      </g>
      <Sparkle x={252} y={140} s={1} color="#7C6BB5" delay="0.6s" />
      <Sparkle x={66} y={120} s={0.8} color="#E85D9B" delay="1.4s" />
      <Heart x={238} y={196} s={0.9} color="#E85D9B" delay="0.9s" />
    </svg>
  );
}

export function LawyerGirl() {
  return (
    <svg className="illus" viewBox="0 0 320 300" role="img" aria-label="A girl in a lawyer's coat holding the scales of justice">
      <Arch id="gradLaw" from="#FFF3E6" to="#FFE3CC" />
      <g className="illus-float">
        {/* bob hair */}
        <path d="M120,118 C116,170 122,192 130,196 L190,196 C198,192 204,170 200,118 C200,82 182,76 160,76 C138,76 120,82 120,118 Z" fill="#2E2230" />
        {/* blazer */}
        <path d="M160,168 C140,168 128,178 126,196 L122,300 L198,300 L194,196 C192,178 180,168 160,168 Z" fill="#5B2A4A" />
        {/* shirt and lapels */}
        <path d="M152,170 L160,186 L168,170 Z" fill="#FFFFFF" />
        <path d="M160,170 L144,182 L160,210 Z" fill="#FBE3EE" />
        <path d="M160,170 L176,182 L160,210 Z" fill="#FBE3EE" />
        <circle cx="160" cy="228" r="2.5" fill="#E85D9B" />
        <circle cx="160" cy="248" r="2.5" fill="#E85D9B" />
        {/* left arm holding a book */}
        <path d="M130,200 Q126,232 146,240" stroke="#5B2A4A" strokeWidth="11" fill="none" strokeLinecap="round" />
        <rect x="128" y="228" width="38" height="26" rx="4" fill="#E9E4F8" stroke="#7C6BB5" strokeWidth="2" />
        <line x1="147" y1="228" x2="147" y2="254" stroke="#7C6BB5" strokeWidth="2" />
        {/* right arm raised, holding the scales */}
        <path d="M190,200 Q214,196 220,176" stroke="#5B2A4A" strokeWidth="11" fill="none" strokeLinecap="round" />
        <circle cx="220" cy="174" r="6.5" fill="#F7C9A0" />
        <line x1="220" y1="128" x2="220" y2="172" stroke="#7C6BB5" strokeWidth="3" strokeLinecap="round" />
        <circle cx="220" cy="126" r="3.5" fill="#7C6BB5" />
        <line x1="204" y1="132" x2="236" y2="132" stroke="#7C6BB5" strokeWidth="3" strokeLinecap="round" />
        <line x1="204" y1="132" x2="198" y2="148" stroke="#7C6BB5" strokeWidth="2" />
        <line x1="204" y1="132" x2="210" y2="148" stroke="#7C6BB5" strokeWidth="2" />
        <path d="M194,148 Q204,160 214,148 Z" fill="#C9BEEF" />
        <line x1="236" y1="132" x2="230" y2="148" stroke="#7C6BB5" strokeWidth="2" />
        <line x1="236" y1="132" x2="242" y2="148" stroke="#7C6BB5" strokeWidth="2" />
        <path d="M226,148 Q236,160 246,148 Z" fill="#C9BEEF" />
        <Face />
      </g>
      {/* floating bits */}
      <g className="illus-float-slow">
        <rect x="60" y="196" width="30" height="38" rx="4" fill="#FFFFFF" stroke="#E8C3D4" strokeWidth="2" transform="rotate(-8 75 215)" />
        <line x1="66" y1="208" x2="84" y2="208" stroke="#E85D9B" strokeWidth="2.5" transform="rotate(-8 75 215)" />
        <line x1="66" y1="216" x2="84" y2="216" stroke="#F6A8C0" strokeWidth="2.5" transform="rotate(-8 75 215)" />
        <line x1="66" y1="224" x2="78" y2="224" stroke="#F6A8C0" strokeWidth="2.5" transform="rotate(-8 75 215)" />
      </g>
      <Sparkle x={256} y={110} s={1} color="#E85D9B" delay="0.4s" />
      <Sparkle x={70} y={140} s={0.8} color="#7C6BB5" delay="1.2s" />
      <Heart x={248} y={210} s={0.8} color="#E85D9B" delay="0.7s" />
    </svg>
  );
}

export function HealthGirl() {
  return (
    <svg className="illus" viewBox="0 0 320 300" role="img" aria-label="A girl with a stethoscope holding a heart">
      <Arch id="gradHealth" from="#FDEEF3" to="#FBD9E8" />
      <g className="illus-float">
        {/* back hair */}
        <path d="M122,118 C118,180 124,210 132,216 L188,216 C196,210 202,180 198,118 C198,82 180,76 160,76 C140,76 122,82 122,118 Z" fill="#2E2230" />
        {/* ponytail */}
        <g className="illus-sway">
          <path d="M186,96 C210,110 216,150 204,190 C200,202 192,204 190,192 C196,160 192,128 178,112 Z" fill="#2E2230" />
        </g>
        <circle cx="188" cy="110" r="6" fill="#E85D9B" />
        {/* dress */}
        <path d="M160,168 C142,168 130,178 128,196 L124,300 L196,300 L192,196 C190,178 178,168 160,168 Z" fill="#F6A8C0" />
        <path d="M146,168 Q160,180 174,168 L174,162 L146,162 Z" fill="#FFFFFF" />
        {/* stethoscope */}
        <path d="M140,176 Q160,214 180,176" stroke="#5B2A4A" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="140" cy="176" r="4" fill="#5B2A4A" />
        <circle cx="180" cy="176" r="4" fill="#5B2A4A" />
        <circle cx="160" cy="214" r="7" fill="#7C6BB5" />
        <circle cx="160" cy="214" r="3.5" fill="#E9E4F8" />
        {/* arms holding a heart */}
        <path d="M132,200 Q130,236 150,242" stroke="#F6A8C0" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M188,200 Q190,236 170,242" stroke="#F6A8C0" strokeWidth="11" fill="none" strokeLinecap="round" />
        <circle cx="150" cy="242" r="6" fill="#F7C9A0" />
        <circle cx="170" cy="242" r="6" fill="#F7C9A0" />
        <path d="M160,262 C148,250 140,242 146,234 C150,229 157,232 160,237 C163,232 170,229 174,234 C180,242 172,250 160,262 Z" fill="#E85D9B" />
        <Face />
      </g>
      {/* floating bits */}
      <g className="illus-float-slow">
        <path d="M70,176 h16 M78,168 v16" stroke="#E85D9B" strokeWidth="4" strokeLinecap="round" />
      </g>
      <Sparkle x={252} y={150} s={1} color="#7C6BB5" delay="0.5s" />
      <Sparkle x={64} y={120} s={0.8} color="#E85D9B" delay="1.1s" />
      <Heart x={244} y={206} s={0.9} color="#F6A8C0" delay="0.8s" />
    </svg>
  );
}

export function AdvocateGirl() {
  return (
    <svg className="illus" viewBox="0 0 320 300" role="img" aria-label="A confident girl with a megaphone">
      <Arch id="gradAdv" from="#E8F6EC" to="#D2EBDC" />
      <g className="illus-float">
        {/* long wavy hair */}
        <path d="M120,118 C116,190 122,224 134,232 L186,232 C198,224 204,190 200,118 C200,82 182,76 160,76 C138,76 120,82 120,118 Z" fill="#2E2230" />
        {/* top and skirt */}
        <path d="M160,168 C142,168 130,178 128,196 L126,240 L194,240 L192,196 C190,178 178,168 160,168 Z" fill="#E85D9B" />
        <path d="M126,240 L194,240 L200,300 L120,300 Z" fill="#5B2A4A" />
        <path d="M150,170 L160,184 L170,170 Z" fill="#FFFFFF" />
        {/* left arm raised, waving */}
        <path d="M132,196 Q116,170 118,146" stroke="#E85D9B" strokeWidth="11" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="142" r="6.5" fill="#F7C9A0" />
        <line x1="112" y1="136" x2="108" y2="128" stroke="#F7C9A0" strokeWidth="3" strokeLinecap="round" />
        <line x1="118" y1="134" x2="118" y2="125" stroke="#F7C9A0" strokeWidth="3" strokeLinecap="round" />
        <line x1="124" y1="136" x2="128" y2="128" stroke="#F7C9A0" strokeWidth="3" strokeLinecap="round" />
        {/* right arm holding a megaphone */}
        <path d="M188,196 Q210,180 216,152" stroke="#E85D9B" strokeWidth="11" fill="none" strokeLinecap="round" />
        <circle cx="216" cy="150" r="6" fill="#F7C9A0" />
        <rect x="208" y="146" width="10" height="18" rx="3" fill="#C7437F" />
        <path d="M216,138 L246,124 L246,160 L216,148 Z" fill="#F6A8C0" stroke="#C7437F" strokeWidth="2" />
        <line x1="246" y1="124" x2="246" y2="160" stroke="#C7437F" strokeWidth="4" strokeLinecap="round" />
        <path d="M254,130 Q262,142 254,154" stroke="#E85D9B" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M262,124 Q274,142 262,160" stroke="#E85D9B" strokeWidth="3" fill="none" strokeLinecap="round" />
        <Face />
        {/* pink headband */}
        <path d="M128,100 Q160,84 192,100 L192,108 Q160,94 128,108 Z" fill="#E85D9B" />
      </g>
      {/* floating bits */}
      <Sparkle x={70} y={140} s={1} color="#E85D9B" delay="0.3s" />
      <Sparkle x={256} y={180} s={0.9} color="#7C6BB5" delay="1.3s" />
      <Sparkle x={84} y={210} s={0.7} color="#F6A8C0" delay="0.8s" />
      <Heart x={248} y={230} s={0.8} color="#E85D9B" delay="1s" />
    </svg>
  );
}
