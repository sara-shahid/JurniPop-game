const HairBack = () => (
  <g>
    <path
      d="M184 159 Q151 166 151 237 L145 333
      Q135 402 155 453 Q166 474 190 465
      L207 373 L213 295 L290 295 L299 373
      L321 465 Q346 470 357 443 Q367 388 350 316
      L350 209 Q340 140 287 119 Q224 101 184 159Z"
      fill="url(#hair)"
    />
    <path
      d="M170 221 Q158 285 170 342 Q163 390 177 433
      M185 251 Q179 316 190 370 Q184 411 194 444
      M330 220 Q346 285 330 342 Q344 390 327 438
      M314 250 Q322 316 310 370 Q320 414 310 445"
      fill="none"
      stroke="#a87553"
      strokeWidth="3"
      strokeLinecap="round"
      opacity=".55"
    />
    <path
      d="M164 260 Q158 326 169 375
      M337 263 Q346 321 336 374"
      fill="none"
      stroke="#d0a17b"
      strokeWidth="1.5"
      opacity=".45"
    />
  </g>
);

const CapeBack = () => (
  <g>
    {/* Burgundy cape silhouette */}
    <path
      d="M211 291
      Q171 302 151 355
      L105 565
      Q93 625 126 689
      Q150 737 179 785
      L213 756
      L250 693
      L287 756
      L321 785
      Q350 737 374 689
      Q407 625 395 565
      L349 355
      Q329 302 289 291
      Q250 315 211 291Z"
      fill="url(#cape)"
      stroke="#a98655"
      strokeWidth="2"
    />

    {/* Burgundy inner folds */}
    <path
      d="M164 356 Q137 477 125 579
      Q125 651 178 753
      L206 708 Q175 575 190 423Z"
      fill="#713342"
      opacity=".85"
    />
    <path
      d="M336 356 Q363 477 375 579
      Q375 651 322 753
      L294 708 Q325 575 310 423Z"
      fill="#713342"
      opacity=".85"
    />

    {/* Cape fabric highlights */}
    <path
      d="M157 383 Q137 509 139 583
      M343 383 Q363 509 361 583"
      fill="none"
      stroke="#c17b78"
      strokeWidth="3"
      opacity=".55"
    />

    {/* Gold cape border */}
    <path
      d="M169 350 Q145 477 118 566
      M331 350 Q355 477 382 566"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="3"
    />

    {/* Decorative cape embroidery */}
    <path
      d="M133 570 l9 8 -9 8 -9 -8Z
      M367 570 l9 8 -9 8 -9 -8Z
      M145 621 l9 8 -9 8 -9 -8Z
      M355 621 l9 8 -9 8 -9 -8Z"
      fill="none"
      stroke="#e3c58b"
      strokeWidth="2"
    />
  </g>
);

const Head = () => (
  <g>
    {/* Hood */}
    <path
      d="M165 220
      Q143 116 211 73
      Q260 38 310 79
      Q365 122 345 222
      L326 276
      Q306 205 250 202
      Q195 209 179 276Z"
      fill="url(#navy)"
      stroke="url(#gold)"
      strokeWidth="2.5"
    />

    {/* Hood inner shadow */}
    <path
      d="M185 190 Q185 106 250 92
      Q317 102 328 190
      Q293 163 250 163
      Q211 164 185 190Z"
      fill="#0b111c"
    />

    {/* Face */}
    <path
      d="M198 160 Q205 125 250 124
      Q295 126 304 160 L300 222
      Q291 264 250 283
      Q211 264 201 222Z"
      fill="url(#skin)"
    />

    {/* Side hair */}
    <path
      d="M190 172 Q185 124 225 105
      Q211 142 211 177 Q204 204 194 222
      Q183 196 190 172Z
      M310 162 Q320 126 290 105
      Q307 143 299 182 Q296 204 307 223
      Q321 191 310 162Z"
      fill="url(#hair)"
    />

    {/* Front bangs */}
    <path
      d="M195 159 Q208 113 253 116
      Q291 115 305 153
      Q282 141 267 146 Q249 152 233 144
      Q212 139 195 159Z"
      fill="#382521"
    />

    {/* Hair strands */}
    <path
      d="M201 145 Q220 123 239 126
      M264 124 Q287 130 296 147"
      fill="none"
      stroke="#b17b59"
      strokeWidth="2"
      strokeLinecap="round"
      opacity=".7"
    />

    {/* Eyebrows */}
    <path
      d="M207 184 Q223 175 239 184
      M261 184 Q278 175 294 184"
      fill="none"
      stroke="#49302a"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* Eyes */}
    <path
      d="M207 198 Q222 185 239 198
      Q224 211 207 198Z
      M261 198 Q278 185 294 198
      Q278 211 261 198Z"
      fill="#f3e9df"
    />
    <ellipse cx="224" cy="198" rx="5.5" ry="7" fill="#637e91" />
    <ellipse cx="278" cy="198" rx="5.5" ry="7" fill="#637e91" />
    <circle cx="224" cy="198" r="2.8" fill="#182330" />
    <circle cx="278" cy="198" r="2.8" fill="#182330" />
    <circle cx="226" cy="195" r="1.4" fill="white" />
    <circle cx="280" cy="195" r="1.4" fill="white" />

    {/* Nose and lips */}
    <path
      d="M250 200 L246 221 Q250 225 255 221"
      fill="none"
      stroke="#a87566"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M239 239 Q245 234 250 237
      Q257 233 263 239 Q257 246 250 246
      Q243 246 239 239Z"
      fill="#9e625f"
    />

    {/* Hair falling over shoulders */}
    <path
      d="M178 202 Q169 270 180 331
      M321 202 Q333 270 320 331"
      fill="none"
      stroke="#b17b59"
      strokeWidth="2.5"
      opacity=".55"
    />
    <path
      d="M188 222 Q177 275 183 324
      Q180 362 174 392
      M312 221 Q326 275 317 324
      Q322 365 329 392"
      fill="none"
      stroke="#8b5b43"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M195 245 Q190 305 195 354
      M305 245 Q310 305 305 354"
      fill="none"
      stroke="#c18b65"
      strokeWidth="2"
      opacity=".55"
    />

    {/* Gold hood ornament */}
    <path d="M250 76 L255 86 L250 96 L245 86Z" fill="url(#gold)" />
  </g>
);

const Neck = () => (
  <g>
    <path
      d="M229 255 Q230 278 222 301
      Q232 320 250 324 Q268 320 278 301
      Q270 278 271 255 Q250 268 229 255Z"
      fill="url(#skin)"
    />
    <path
      d="M231 277 Q239 290 250 292
      Q263 289 270 277 L275 303
      Q264 319 250 320 Q235 317 224 303Z"
      fill="#9f6e60"
      opacity=".24"
    />
  </g>
);

const Torso = () => (
  <g>
    {/* Tailored upper costume */}
    <path
      d="M215 296 Q233 312 250 316
      Q268 312 285 296 Q314 304 326 350
      L310 414 Q301 440 293 467
      L290 500 Q250 512 210 500
      L207 467 Q199 440 190 414
      L174 350 Q186 304 215 296Z"
      fill="url(#fabric)"
      stroke="#92764e"
      strokeWidth="1.8"
    />

    {/* Inner shirt */}
    <path
      d="M231 308 L250 335 L269 308
      L277 421 L250 440 L223 421Z"
      fill="#101a29"
    />

    {/* Gold collar embroidery */}
    <path
      d="M217 300 Q235 324 250 335
      Q269 324 283 300"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="3.5"
    />

    {/* Central embroidered panel */}
    <path
      d="M250 343 L258 355 L250 367
      L242 355Z
      M250 375 L258 387 L250 399
      L242 387Z
      M250 407 L258 419 L250 431
      L242 419Z"
      fill="none"
      stroke="#d9b879"
      strokeWidth="1.7"
    />

    {/* Tailored seams */}
    <path
      d="M196 352 Q209 389 214 430
      M304 352 Q291 389 286 430"
      fill="none"
      stroke="#657185"
      strokeWidth="2"
      opacity=".65"
    />

    {/* Shoulder gold details */}
    <path
      d="M189 326 Q202 316 216 313
      M311 326 Q298 316 284 313"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="3"
    />

    {/* Waist belt */}
    <path
      d="M207 469 Q250 480 293 469
      L297 490 Q250 505 203 490Z"
      fill="url(#leather)"
      stroke="url(#gold)"
      strokeWidth="2"
    />

    {/* Belt embroidery */}
    <path
      d="M214 480 l6 5 -6 5 -6 -5Z
      M286 480 l6 5 -6 5 -6 -5Z"
      fill="none"
      stroke="#e5c68e"
      strokeWidth="1.5"
    />

    {/* Decorative central buckle */}
    <path
      d="M250 471 L263 480 L250 494 L237 480Z"
      fill="#9d7947"
      stroke="#f0d8a2"
      strokeWidth="2"
    />
    <circle cx="250" cy="481" r="4" fill="#f3dfac" />

    {/* Small belt ornament */}
    <path
      d="M280 492 L294 514 L284 525 L272 500Z"
      fill="#79563d"
      stroke="url(#gold)"
      strokeWidth="1.5"
    />
  </g>
);

const Arms = () => (
  <g>
    {/* Left upper sleeve */}
    <path
      d="M191 323 Q168 326 158 357
      L148 408 Q146 428 160 438
      Q176 445 188 426 L208 367
      Q216 339 191 323Z"
      fill="url(#fabric)"
      stroke="#88734f"
      strokeWidth="1.5"
    />

    {/* Left forearm */}
    <path
      d="M160 426 Q174 427 188 420
      L176 480 Q171 502 153 506
      Q135 504 134 486 L145 442Z"
      fill="url(#fabric)"
      stroke="#88734f"
      strokeWidth="1.5"
    />

    {/* Right upper sleeve */}
    <path
      d="M309 323 Q332 326 342 357
      L352 408 Q354 428 340 438
      Q324 445 312 426 L292 367
      Q284 339 309 323Z"
      fill="url(#fabric)"
      stroke="#88734f"
      strokeWidth="1.5"
    />

    {/* Right forearm */}
    <path
      d="M340 426 Q326 427 312 420
      L324 480 Q329 502 347 506
      Q365 504 366 486 L355 442Z"
      fill="url(#fabric)"
      stroke="#88734f"
      strokeWidth="1.5"
    />

    {/* Sleeve embroidery */}
    <path
      d="M158 365 Q174 376 196 373
      M342 365 Q326 376 304 373
      M153 445 Q169 452 183 442
      M347 445 Q331 452 317 442"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="2.5"
    />

    {/* Sleeve decorative diamonds */}
    <path
      d="M174 391 l6 8 -6 8 -6 -8Z
      M326 391 l6 8 -6 8 -6 -8Z"
      fill="none"
      stroke="#e0c48e"
      strokeWidth="1.6"
    />

    {/* Folds */}
    <path
      d="M168 365 Q158 392 157 410
      M332 365 Q342 392 343 410
      M165 445 Q159 461 155 471
      M335 445 Q341 461 345 471"
      fill="none"
      stroke="#738096"
      strokeWidth="2"
      opacity=".5"
    />

    {/* Gold cuffs */}
    <path
      d="M134 474 Q154 484 177 472
      L173 496 Q151 510 136 495Z"
      fill="#111a28"
      stroke="url(#gold)"
      strokeWidth="2.5"
    />
    <path
      d="M366 474 Q346 484 323 472
      L327 496 Q349 510 364 495Z"
      fill="#111a28"
      stroke="url(#gold)"
      strokeWidth="2.5"
    />
  </g>
);

const Hands = () => (
  <g>
    {/* Left glove */}
    <path
      d="M140 493 Q130 495 130 507
      L132 526 Q134 533 140 530
      L143 514 L145 537 Q149 544 154 536
      L153 515 L159 533 Q165 537 168 529
      L161 506 Q156 494 146 492Z"
      fill="url(#leather)"
      stroke="#b18b55"
      strokeWidth="1.4"
    />
    <path
      d="M138 504 Q124 497 120 509
      Q119 520 133 525 L143 515Z"
      fill="url(#leather)"
      stroke="#b18b55"
      strokeWidth="1.4"
    />

    {/* Right glove */}
    <path
      d="M360 493 Q370 495 370 507
      L368 526 Q366 533 360 530
      L357 514 L355 537 Q351 544 346 536
      L347 515 L341 533 Q335 537 332 529
      L339 506 Q344 494 354 492Z"
      fill="url(#leather)"
      stroke="#b18b55"
      strokeWidth="1.4"
    />
    <path
      d="M362 504 Q376 497 380 509
      Q381 520 367 525 L357 515Z"
      fill="url(#leather)"
      stroke="#b18b55"
      strokeWidth="1.4"
    />

    {/* Finger detailing */}
    <path
      d="M143 516 L140 529 M153 516 L152 535
      M159 514 L164 529 M357 516 L360 529
      M347 516 L348 535 M341 514 L336 529"
      fill="none"
      stroke="#b48e5b"
      strokeWidth="1"
    />
  </g>
);

const Skirt = () => (
  <g>
    {/* Main flowing skirt */}
    <path
      d="M207 487
      Q250 503 293 487
      L315 559
      Q326 628 352 718
      L382 811
      Q320 833 250 822
      Q180 833 118 811
      L148 718
      Q174 628 185 559Z"
      fill="url(#fabric)"
      stroke="#a98753"
      strokeWidth="2"
    />

    {/* Left flowing fabric panel */}
    <path
      d="M185 535
      Q175 651 148 718
      L118 811 Q153 822 183 823
      Q194 713 213 610
      L226 508Z"
      fill="#26364b"
      opacity=".85"
    />

    {/* Right flowing fabric panel */}
    <path
      d="M315 535
      Q325 651 352 718
      L382 811 Q347 822 317 823
      Q306 713 287 610
      L274 508Z"
      fill="#101b2b"
      opacity=".85"
    />

    {/* Central illuminated panel */}
    <path
      d="M226 508 Q250 522 274 508
      Q281 643 310 816
      Q250 829 190 816
      Q219 643 226 508Z"
      fill="#26384f"
      opacity=".65"
    />

    {/* Natural flowing folds */}
    <path
      d="M204 526 Q205 646 170 784
      M226 536 Q230 671 207 815
      M250 537 Q250 683 250 818
      M276 536 Q270 671 293 815
      M296 526 Q295 646 330 784"
      fill="none"
      stroke="#708096"
      strokeWidth="2"
      opacity=".42"
    />

    {/* Gold embroidered side borders */}
    <path
      d="M185 540 Q174 668 143 805
      M315 540 Q326 668 357 805"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="3"
    />

    {/* Bottom hem */}
    <path
      d="M120 809 Q250 840 380 809"
      fill="none"
      stroke="url(#gold)"
      strokeWidth="4"
    />

    {/* Embroidered hem details */}
    {Array.from({ length: 11 }, (_, i) => (
      <path
        key={i}
        d={`M${145 + i * 21} 813 l5 -8 5 8 -5 8Z`}
        fill="none"
        stroke="#d9b878"
        strokeWidth="1.5"
      />
    ))}

    {/* Small waist-to-skirt ornaments */}
    <path
      d="M220 511 l7 10 -7 10 -7 -10Z
      M280 511 l7 10 -7 10 -7 -10Z"
      fill="none"
      stroke="#e2c58c"
      strokeWidth="1.8"
    />
  </g>
);

const Boots = () => (
  <g>
    {/* Left boot */}
    <path
      d="M180 763 Q201 770 230 763
      L231 839 L219 862 L175 862
      Q174 822 180 763Z"
      fill="url(#leather)"
      stroke="url(#gold)"
      strokeWidth="2"
    />

    {/* Right boot */}
    <path
      d="M270 763 Q299 770 320 763
      Q326 822 325 862 L281 862
      L269 839Z"
      fill="url(#leather)"
      stroke="url(#gold)"
      strokeWidth="2"
    />

    {/* Boot tops */}
    <path
      d="M180 763 Q204 774 230 763
      L230 781 Q204 791 179 781Z
      M270 763 Q296 774 320 763
      L321 781 Q296 791 270 781Z"
      fill="#263345"
      stroke="url(#gold)"
      strokeWidth="2"
    />

    {/* Boot tongues */}
    <path
      d="M190 790 Q202 782 218 790
      L218 844 L188 844Z
      M282 790 Q298 782 310 790
      L312 844 L281 844Z"
      fill="#594031"
    />

    {/* Gold laces */}
    <path
      d="M191 805 L216 805 M190 816 L217 816
      M189 827 L218 827
      M284 805 L309 805 M283 816 L310 816
      M282 827 L311 827"
      stroke="#e0c28b"
      strokeWidth="2.5"
      strokeLinecap="round"
    />

    {/* Boot decorative straps */}
    <path
      d="M181 785 L229 785 M273 785 L319 785"
      stroke="url(#gold)"
      strokeWidth="2.5"
    />

    {/* Toe caps */}
    <path
      d="M175 844 Q198 837 220 847
      Q238 856 240 878
      Q213 888 160 879
      Q160 858 175 844Z
      M281 847 Q302 837 325 844
      Q340 858 340 879
      Q287 888 260 878
      Q262 856 281 847Z"
      fill="#30241f"
      stroke="#b18b55"
      strokeWidth="2"
    />

    {/* Soles */}
    <path
      d="M160 875 Q200 887 240 875
      L240 888 Q200 899 161 888Z
      M260 875 Q300 887 340 875
      L339 888 Q300 899 260 888Z"
      fill="#090d13"
      stroke="#a08050"
      strokeWidth="1.5"
    />
  </g>
);

export default function Heroine() {
  return (
    <svg
      viewBox="0 0 500 920"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      role="img"
      aria-label="JurniPop heroine wearing a navy blue embroidered costume and burgundy-lined cape"
    >
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5d6bd" />
          <stop offset=".5" stopColor="#dcae92" />
          <stop offset="1" stopColor="#a87563" />
        </linearGradient>

        <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#40516a" />
          <stop offset=".5" stopColor="#1c2a3e" />
          <stop offset="1" stopColor="#090f19" />
        </linearGradient>

        <linearGradient id="fabric" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34465e" />
          <stop offset=".5" stopColor="#19283e" />
          <stop offset="1" stopColor="#0a111b" />
        </linearGradient>

        <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#986448" />
          <stop offset=".5" stopColor="#55362d" />
          <stop offset="1" stopColor="#21191a" />
        </linearGradient>

        <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#70503b" />
          <stop offset=".55" stopColor="#38291f" />
          <stop offset="1" stopColor="#171719" />
        </linearGradient>

        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2dca7" />
          <stop offset=".5" stopColor="#c39b5c" />
          <stop offset="1" stopColor="#80603b" />
        </linearGradient>

        <linearGradient id="cape" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#29364b" />
          <stop offset=".5" stopColor="#172438" />
          <stop offset="1" stopColor="#101827" />
        </linearGradient>
      </defs>

      {/* Back layers */}
      <HairBack />
      <CapeBack />

      {/* Lower costume */}
      <Skirt />
      <Boots />

      {/* Upper costume */}
      <Torso />
      <Neck />
      <Arms />
      <Hands />

      {/* Face and hood in foreground */}
      <Head />
    </svg>
  );
}
