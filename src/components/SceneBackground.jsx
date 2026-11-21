import { useId } from "react";

export default function SceneBackground() {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");

  const stars = [
    [120, 110, 2],
    [240, 190, 3],
    [380, 95, 2],
    [520, 165, 2],
    [680, 85, 3],
    [810, 180, 2],
    [950, 100, 2],
    [1100, 160, 3],
    [1280, 95, 2],
    [1430, 210, 2],
    [330, 280, 2],
    [900, 285, 2],
    [1180, 300, 2],
    [1450, 380, 2],
  ];

  return (
    <svg
      viewBox="0 0 1536 1024"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#111b32" />
          <stop offset="55%" stopColor="#263c59" />
          <stop offset="100%" stopColor="#536c7b" />
        </linearGradient>

        <linearGradient id={`${uid}-moon`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff5d8" />
          <stop offset="100%" stopColor="#e8bd79" />
        </linearGradient>

        <linearGradient id={`${uid}-palace`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#53647a" />
          <stop offset="100%" stopColor="#202d43" />
        </linearGradient>

        <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#658b96" />
          <stop offset="100%" stopColor="#182e45" />
        </linearGradient>

        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor="#f8c978" stopOpacity=".4" />
          <stop offset="100%" stopColor="#f8c978" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-lantern`}>
          <stop offset="0%" stopColor="#ffe8a9" />
          <stop offset="100%" stopColor="#c8793d" />
        </linearGradient>
      </defs>

      {/* Night sky */}
      <rect width="1536" height="1024" fill={`url(#${uid}-sky)`} />

      {/* Moonlight */}
      <circle cx="1110" cy="205" r="180" fill={`url(#${uid}-glow)`} />
      <circle cx="1110" cy="205" r="62" fill={`url(#${uid}-moon)`} />

      {/* Stars */}
      {stars.map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} fill="#fff0c9" opacity=".8">
          <animate
            attributeName="opacity"
            values=".35;.95;.35"
            dur={`${2 + (index % 4)}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}

      {/* Distant clouds */}
      <g fill="#9aabb3" opacity=".13">
        <path d="M0 300 Q90 240 180 290 T380 280 Q450 240 530 290 L530 350 L0 350Z" />
        <path d="M820 330 Q930 260 1040 315 T1260 300 Q1370 250 1536 315 L1536 370 L820 370Z" />
      </g>

      {/* Distant city silhouette */}
      <g fill="#293c53" opacity=".75">
        <path d="M0 590 V450 H55 V405 H95 V450 H145 V390 H190 V450 H240 V420 H300 V590Z" />
        <path d="M1120 590 V450 H1180 V400 H1225 V450 H1280 V370 H1330 V450 H1390 V410 H1440 V450 H1536 V590Z" />
      </g>

      {/* Left palace */}
      <g
        fill={`url(#${uid}-palace)`}
        stroke="#8b98a0"
        strokeOpacity=".4"
        strokeWidth="3"
      >
        <path d="M0 1024 V535 H55 V465 Q90 390 125 465 V535 H175 V420 Q220 340 265 420 V535 H310 V475 Q350 405 390 475 V535 H430 V1024Z" />
        <path
          d="M0 535 H430 V570 H0Z"
          fill="#9b866b"
          stroke="none"
          opacity=".6"
        />
        <path
          d="M35 535 V1024 M135 535 V1024 M235 535 V1024 M335 535 V1024"
          stroke="#a5a18e"
          strokeOpacity=".22"
        />
      </g>

      {/* Palace arches */}
      <g fill="#17263b" stroke="#a8a18a" strokeOpacity=".5" strokeWidth="4">
        <path d="M65 1024 V730 Q100 665 135 730 V1024Z" />
        <path d="M165 1024 V700 Q205 625 245 700 V1024Z" />
        <path d="M270 1024 V735 Q305 675 340 735 V1024Z" />
      </g>

      {/* Right palace and towers */}
      <g
        fill={`url(#${uid}-palace)`}
        stroke="#a3a18f"
        strokeOpacity=".4"
        strokeWidth="3"
      >
        <path d="M1120 1024 V535 H1170 V440 Q1210 370 1250 440 V535 H1290 V380 Q1340 290 1390 380 V535 H1430 V455 Q1470 390 1510 455 V535 H1536 V1024Z" />
        <path d="M1260 380 Q1340 245 1420 380Z" fill="#647487" />
        <path d="M1320 300 V250 Q1340 190 1360 250 V300Z" fill="#52677b" />
        <path d="M1160 440 Q1210 345 1260 440Z" fill="#617488" />
        <path d="M1430 455 Q1470 365 1510 455Z" fill="#617488" />
      </g>

      {/* Windows */}
      <g fill="#e9b96e" opacity=".65">
        <path d="M1190 600 V555 Q1210 525 1230 555 V600Z" />
        <path d="M1320 530 V475 Q1340 445 1360 475 V530Z" />
        <path d="M1450 620 V570 Q1470 540 1490 570 V620Z" />
      </g>

      {/* Bridge */}
      <path
        d="M390 690 Q750 570 1120 690 L1120 735 Q750 635 390 735Z"
        fill="#344b60"
        stroke="#87969b"
        strokeWidth="5"
      />
      <path
        d="M440 685 Q750 590 1070 685"
        fill="none"
        stroke="#d1b27d"
        strokeOpacity=".45"
        strokeWidth="4"
      />

      {/* Waterfall */}
      <path
        d="M690 720 Q760 745 830 720 L870 1024 H650Z"
        fill={`url(#${uid}-water)`}
        opacity=".85"
      />
      <path
        d="M730 760 Q750 850 720 1024 M790 750 Q820 870 800 1024"
        fill="none"
        stroke="#a8c7c4"
        strokeOpacity=".25"
        strokeWidth="7"
      />

      {/* Water reflections */}
      <g stroke="#9cb7b7" strokeOpacity=".28" strokeWidth="3">
        <path d="M520 850 H670 M870 890 H1080 M590 940 H750 M900 980 H1190" />
        <path d="M300 900 H470 M1060 830 H1260" />
      </g>

      {/* Hanging lantern */}
      <g>
        <path d="M150 0 V115" stroke="#c4a878" strokeWidth="3" />
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-3 150 145;3 150 145;-3 150 145"
            dur="5s"
            repeatCount="indefinite"
          />
          <circle cx="150" cy="145" r="65" fill={`url(#${uid}-glow)`} />
          <path
            d="M130 115 H170 L180 135 L170 175 H130 L120 135Z"
            fill={`url(#${uid}-lantern)`}
            stroke="#9d693d"
            strokeWidth="4"
          />
          <path
            d="M130 135 H170 M130 155 H170"
            stroke="#855633"
            strokeWidth="3"
          />
          <path
            d="M145 115 V175 M155 115 V175"
            stroke="#855633"
            strokeWidth="3"
          />
          <path
            d="M140 105 Q150 90 160 105"
            fill="none"
            stroke="#c9a36c"
            strokeWidth="4"
          />
          <path d="M145 178 L150 190 L155 178" fill="#b57b46" />
        </g>
      </g>

      {/* Foreground foliage */}
      <g fill="#142b32">
        <path d="M0 1024 Q30 900 100 860 Q65 960 145 1024Z" />
        <path d="M0 950 Q80 900 150 930 Q75 965 0 1000Z" />
        <path d="M1536 1024 Q1480 900 1400 865 Q1450 970 1360 1024Z" />
        <path d="M1536 940 Q1460 890 1390 920 Q1460 970 1536 1000Z" />
      </g>

      {/* Atmospheric foreground */}
      <rect
        width="1536"
        height="1024"
        fill="none"
        stroke="#101b2b"
        strokeWidth="90"
        opacity=".3"
      />
    </svg>
  );
}
