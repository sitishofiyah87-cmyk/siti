interface RankBadgeSvgProps {
  primaryColor: string;
  accentColor: string;
  iconEmoji: string;
}

export function RankBadgeSvg({ primaryColor, accentColor, iconEmoji }: RankBadgeSvgProps) {
  return (
    <svg
      viewBox="0 0 140 140"
      className="w-full h-full drop-shadow-[0_0_20px_rgba(251,191,36,0.45)]"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Lencana Penghargaan Astronaut"
    >
      <polygon
        points="70,8 88,46 130,52 99,80 107,122 70,102 33,122 41,80 10,52 52,46"
        fill={primaryColor}
        stroke={accentColor}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="70" cy="70" r="32" fill="#0f172a" stroke={accentColor} strokeWidth="3" />
      <text x="70" y="80" textAnchor="middle" fontSize="30">
        {iconEmoji}
      </text>
    </svg>
  );
}
