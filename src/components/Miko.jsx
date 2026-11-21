export default function Miko() {
  return (
    <svg
      viewBox="0 0 260 390"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      role="img"
      aria-label="Miko, a cheerful little adventure companion"
    >
      <defs>
        <linearGradient id="mikoHair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#80513A" />
          <stop offset="48%" stopColor="#583526" />
          <stop offset="100%" stopColor="#33231F" />
        </linearGradient>

        <linearGradient id="mikoSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8D3AE" />
          <stop offset="100%" stopColor="#D99D78" />
        </linearGradient>

        <linearGradient id="mikoJacket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D88964" />
          <stop offset="55%" stopColor="#B96045" />
          <stop offset="100%" stopColor="#824536" />
        </linearGradient>

        <linearGradient id="mikoNavy" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#40556A" />
          <stop offset="100%" stopColor="#202F40" />
        </linearGradient>

        <linearGradient id="mikoGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5D58A" />
          <stop offset="100%" stopColor="#BD8842" />
        </linearGradient>

        <filter id="mikoShadow" x="-30%" y="-30%" width="160%" height="170%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse
        cx="130"
        cy="373"
        rx="62"
        ry="9"
        fill="#101C2A"
        opacity="0.16"
        filter="url(#mikoShadow)"
      />

      {/* Hair behind body */}
      <path
        d="M86 91
           C70 67 82 34 109 25
           C133 13 165 27 176 50
           C189 75 176 105 168 129
           L91 133Z"
        fill="url(#mikoHair)"
      />

      {/* Back hair locks */}
      <path
        d="M89 75 C70 100 78 133 88 151
           L104 142 L105 85Z"
        fill="#513327"
      />
      <path
        d="M169 74 C188 99 180 128 172 145
           L158 137 L158 83Z"
        fill="#392820"
      />

      {/* Legs */}
      <path
        d="M96 276 L132 277 L127 342
           Q122 351 108 349 L96 344Z"
        fill="#26394A"
      />
      <path
        d="M133 277 L165 274 L162 342
           Q155 351 141 347 L133 341Z"
        fill="#202F40"
      />

      {/* Trouser folds */}
      <path
        d="M104 293 L111 327 M119 289 L116 316
           M147 291 L151 319 M159 290 L153 331"
        stroke="#667889"
        strokeWidth="2"
        opacity="0.35"
        fill="none"
        strokeLinecap="round"
      />

      {/* Boots */}
      <path
        d="M99 337
           Q112 342 126 337
           L128 354 Q126 364 116 367
           L83 367 Q77 364 82 355
           Q88 347 99 337Z"
        fill="#342D2A"
      />
      <path
        d="M140 338
           Q153 342 164 336
           L174 354 Q179 364 168 367
           L137 367 Q131 364 134 355Z"
        fill="#342D2A"
      />
      <path
        d="M83 360 Q103 365 127 360
           M136 360 Q155 365 175 360"
        stroke="#C49A61"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Body silhouette */}
      <path
        d="M98 178
           Q112 166 130 166
           Q151 166 164 179
           L178 276
           Q155 291 130 290
           Q104 290 81 276Z"
        fill="url(#mikoJacket)"
      />

      {/* Inner shirt */}
      <path
        d="M115 174 L145 174
           L153 274 Q132 282 108 274Z"
        fill="#E9D9BD"
      />

      {/* Jacket panels */}
      <path
        d="M98 179
           Q111 169 121 169
           L130 205 L119 270
           L105 281 L82 275Z"
        fill="url(#mikoJacket)"
      />
      <path
        d="M145 169
           Q157 171 164 181
           L178 276 L153 281
           L139 269 L130 205Z"
        fill="#A95340"
      />

      {/* Jacket seams */}
      <path
        d="M101 191 Q91 225 98 265
           M158 190 Q169 230 164 265"
        stroke="#F0B18A"
        strokeWidth="1.8"
        opacity="0.55"
        fill="none"
      />

      {/* Collar */}
      <path
        d="M111 168 L130 192 L149 168
           L145 190 L130 202 L114 190Z"
        fill="#26394A"
      />
      <path
        d="M114 171 L130 190 L145 171"
        stroke="#EBC878"
        strokeWidth="2"
        fill="none"
      />

      {/* Center jacket trim */}
      <path
        d="M130 202 L130 277"
        stroke="#EBC878"
        strokeWidth="2"
        opacity="0.9"
      />

      {/* Buttons */}
      <circle cx="137" cy="220" r="2.5" fill="#F3D28A" />
      <circle cx="137" cy="239" r="2.5" fill="#F3D28A" />
      <circle cx="137" cy="258" r="2.5" fill="#F3D28A" />

      {/* Belt */}
      <path
        d="M88 273 Q130 282 172 273 L173 286
           Q130 298 86 286Z"
        fill="#49372D"
      />
      <rect
        x="122"
        y="274"
        width="17"
        height="13"
        rx="3"
        fill="url(#mikoGold)"
      />
      <rect x="126" y="277" width="9" height="7" rx="1" fill="#49372D" />

      {/* Left arm */}
      <path
        d="M99 184
           Q87 181 79 195
           L61 246
           Q57 258 67 265
           Q76 270 83 258
           L108 211Z"
        fill="url(#mikoJacket)"
      />
      <path
        d="M77 205 Q70 228 66 246"
        stroke="#E9A17D"
        strokeWidth="2"
        fill="none"
        opacity="0.55"
      />

      {/* Right arm */}
      <path
        d="M160 182
           Q174 181 181 195
           L197 238
           Q202 251 191 259
           Q180 265 175 251
           L151 211Z"
        fill="#B65F47"
      />
      <path
        d="M180 205 Q189 227 194 241"
        stroke="#E9A17D"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />

      {/* Left sleeve cuff */}
      <path
        d="M60 246 Q69 254 83 254 L79 267
           Q67 272 58 260Z"
        fill="#26394A"
      />
      <path
        d="M61 252 Q71 259 81 259"
        stroke="#EBC878"
        strokeWidth="2"
        fill="none"
      />

      {/* Right sleeve cuff */}
      <path
        d="M178 248 Q190 244 199 238 L204 251
           Q197 264 185 264Z"
        fill="#26394A"
      />
      <path
        d="M183 255 Q193 252 201 246"
        stroke="#EBC878"
        strokeWidth="2"
        fill="none"
      />

      {/* Left hand */}
      <path
        d="M59 259
           Q54 264 57 274
           L64 284
           Q69 290 74 285
           Q79 281 75 275
           L72 266
           Q67 258 59 259Z"
        fill="url(#mikoSkin)"
      />
      <path
        d="M59 270 Q64 272 67 280
           M65 267 Q70 273 71 278"
        stroke="#BD8062"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Right hand - playful raised gesture */}
      <path
        d="M194 250
           Q202 247 205 239
           L207 226
           Q209 221 213 224
           Q217 226 215 233
           L214 238
           Q219 232 223 236
           Q226 240 220 246
           L214 258
           Q209 267 199 264
           L190 260Z"
        fill="url(#mikoSkin)"
      />
      <path
        d="M207 240 Q211 243 214 238
           M211 250 Q215 250 219 246"
        stroke="#BD8062"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Neck */}
      <path
        d="M116 143
           L115 177
           Q130 190 145 177
           L144 143Z"
        fill="url(#mikoSkin)"
      />
      <path
        d="M116 158 Q130 171 144 158"
        stroke="#C68B6C"
        strokeWidth="2"
        fill="none"
        opacity="0.5"
      />

      {/* Ears */}
      <ellipse cx="91" cy="105" rx="10" ry="15" fill="#E9B996" />
      <ellipse cx="169" cy="105" rx="10" ry="15" fill="#E9B996" />
      <path
        d="M91 100 Q97 104 94 111"
        stroke="#BD8062"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M169 100 Q163 104 166 111"
        stroke="#BD8062"
        strokeWidth="2"
        fill="none"
      />

      {/* Face */}
      <path
        d="M91 84
           Q91 49 130 48
           Q169 49 169 84
           L165 124
           Q159 153 130 161
           Q101 153 95 124Z"
        fill="url(#mikoSkin)"
      />

      {/* Face shadows */}
      <path
        d="M94 112 Q100 139 119 149
           Q106 146 99 133Z"
        fill="#C98368"
        opacity="0.22"
      />
      <path
        d="M166 112 Q160 139 141 149
           Q154 146 161 133Z"
        fill="#C98368"
        opacity="0.2"
      />

      {/* Hair cap */}
      <path
        d="M87 99
           Q76 59 105 39
           Q131 19 158 40
           Q183 57 172 100
           L165 112
           Q161 88 148 76
           Q132 91 109 85
           Q99 83 92 108Z"
        fill="url(#mikoHair)"
      />

      {/* Hair fringe */}
      <path
        d="M91 79
           Q104 39 134 43
           Q157 43 171 73
           Q158 68 151 83
           Q144 91 137 85
           Q129 77 124 83
           Q113 93 104 84
           Q97 82 91 91Z"
        fill="#573629"
      />

      {/* Individual fringe locks */}
      <path
        d="M105 54 Q113 65 109 84
           M119 47 Q128 63 122 82
           M137 47 Q145 63 140 82
           M151 53 Q160 68 153 83"
        stroke="#A36A49"
        strokeWidth="2"
        opacity="0.65"
        fill="none"
        strokeLinecap="round"
      />

      {/* Side hair locks */}
      <path
        d="M90 78 Q78 109 93 133
           Q100 143 104 134
           L102 99Z"
        fill="#513327"
      />
      <path
        d="M170 77 Q183 108 166 136
           Q160 143 157 133
           L160 99Z"
        fill="#382720"
      />

      {/* Eyebrows */}
      <path
        d="M103 99 Q114 92 123 99"
        stroke="#56372D"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M138 99 Q148 92 157 99"
        stroke="#56372D"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Eyes */}
      <path
        d="M102 108 Q112 100 124 109
           Q124 121 113 123 Q103 121 102 108Z"
        fill="#FFF8E9"
      />
      <path
        d="M136 109 Q148 100 158 108
           Q157 121 147 123 Q136 121 136 109Z"
        fill="#FFF8E9"
      />

      {/* Irises */}
      <ellipse cx="114" cy="112" rx="5.8" ry="8" fill="#527D7A" />
      <ellipse cx="147" cy="112" rx="5.8" ry="8" fill="#527D7A" />
      <ellipse cx="115" cy="113" rx="2.7" ry="5" fill="#172A32" />
      <ellipse cx="148" cy="113" rx="2.7" ry="5" fill="#172A32" />

      {/* Eye highlights */}
      <circle cx="116" cy="108" r="2.2" fill="white" />
      <circle cx="149" cy="108" r="2.2" fill="white" />

      {/* Nose */}
      <path
        d="M128 117 Q124 128 130 130"
        stroke="#B8785E"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Blush */}
      <ellipse cx="103" cy="130" rx="8" ry="4" fill="#D9877A" opacity="0.35" />
      <ellipse cx="157" cy="130" rx="8" ry="4" fill="#D9877A" opacity="0.35" />

      {/* Smile */}
      <path
        d="M119 137 Q130 146 141 137"
        stroke="#9D574C"
        strokeWidth="2.8"
        fill="none"
        strokeLinecap="round"
      />

      {/* Tiny tooth */}
      <path
        d="M126 140 Q130 142 134 140"
        stroke="#FFF8E9"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Hair highlight */}
      <path
        d="M101 52 Q119 31 143 43"
        stroke="#B17A56"
        strokeWidth="3"
        opacity="0.45"
        fill="none"
        strokeLinecap="round"
      />

      {/* Small jacket badge */}
      <circle cx="154" cy="211" r="8" fill="#26394A" />
      <path
        d="M154 205 L156 210 L161 212 L156 214 L154 219
           L152 214 L147 212 L152 210Z"
        fill="url(#mikoGold)"
      />

      {/* Wrist detail */}
      <circle cx="69" cy="259" r="2" fill="#EBC878" />
      <circle cx="194" cy="253" r="2" fill="#EBC878" />
    </svg>
  );
}
