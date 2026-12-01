import { useState } from "react";
import { ASSETS } from "../data/gameData.js";

const MOOD_META = {
  happy: {
    label: "Happy",
    ring: "border-[#E8B45B] ring-2 ring-[#E8B45B]/55",
    tint: "bg-[#E8B45B]/10",
    badgeBg: "bg-[#E8B45B] text-[#141E30]",
    motion: "animate-bounce",
    icon: "sparkle",
  },
  laughing: {
    label: "Laughing",
    ring: "border-[#E8B45B] ring-2 ring-[#FFE59E]/80",
    tint: "bg-[#FFE59E]/15",
    badgeBg: "bg-[#FFE59E] text-[#141E30]",
    motion: "animate-bounce",
    icon: "laugh",
  },
  excited: {
    label: "Excited",
    ring: "border-[#E8B45B] ring-2 ring-[#FF9B42]/75",
    tint: "bg-[#FF9B42]/12",
    badgeBg: "bg-[#FF9B42] text-[#141E30]",
    motion: "animate-bounce",
    icon: "sparkle",
  },
  playful: {
    label: "Playful",
    ring: "border-[#E8B45B] ring-2 ring-[#E8B45B]/55",
    tint: "bg-[#E8B45B]/10",
    badgeBg: "bg-[#E8B45B] text-[#141E30]",
    motion: "",
    icon: "sparkle",
  },
  curious: {
    label: "Curious",
    ring: "border-[#3E7180] ring-2 ring-[#76C7D8]/50",
    tint: "bg-[#76C7D8]/10",
    badgeBg: "bg-[#3E7180] text-[#F4EBDD]",
    motion: "",
    icon: "question",
  },
  warm: {
    label: "Warm",
    ring: "border-[#E8B45B]/80 ring-1 ring-[#E8B45B]/40",
    tint: "bg-[#E8B45B]/8",
    badgeBg: "bg-[#5E7347] text-[#F4EBDD]",
    motion: "",
    icon: "warm",
  },
  relieved: {
    label: "Relieved",
    ring: "border-[#5E7347] ring-2 ring-[#8FB7A6]/65",
    tint: "bg-[#8FB7A6]/15",
    badgeBg: "bg-[#5E7347] text-[#F4EBDD]",
    motion: "",
    icon: "warm",
  },
  confident: {
    label: "Confident",
    ring: "border-[#1E3046] ring-2 ring-[#E8B45B]/65",
    tint: "bg-[#E8B45B]/10",
    badgeBg: "bg-[#141E30] text-[#FFE59E]",
    motion: "",
    icon: "star",
  },
  determined: {
    label: "Ready",
    ring: "border-[#141E30] ring-2 ring-[#E8B45B]/75",
    tint: "bg-[#1E3046]/10",
    badgeBg: "bg-[#141E30] text-[#E8B45B]",
    motion: "",
    icon: "star",
  },
  sad: {
    label: "Sad",
    ring: "border-[#5C7A99] ring-2 ring-[#76C7D8]/55",
    tint: "bg-[#1E3046]/25",
    badgeBg: "bg-[#3E7180] text-[#F4EBDD]",
    motion: "",
    icon: "tear",
  },
  crying: {
    label: "Crying",
    ring: "border-[#4A80A8] ring-2 ring-[#76C7D8]/80",
    tint: "bg-[#1E3046]/32",
    badgeBg: "bg-[#2C5A7A] text-[#F4EBDD]",
    motion: "animate-pulse",
    icon: "tear",
  },
  worried: {
    label: "Worried",
    ring: "border-[#C56B4B] ring-2 ring-[#E8B45B]/60",
    tint: "bg-[#C56B4B]/14",
    badgeBg: "bg-[#C56B4B] text-[#F4EBDD]",
    motion: "animate-pulse",
    icon: "sweat",
  },
  fear: {
    label: "Scared",
    ring: "border-[#B83B2E] ring-2 ring-[#FF9B42]/80",
    tint: "bg-[#8A241E]/20",
    badgeBg: "bg-[#8A241E] text-[#FFE59E]",
    motion: "animate-pulse",
    icon: "shock",
  },
  nervous: {
    label: "Nervous",
    ring: "border-[#C56B4B] ring-2 ring-[#FF9B42]/60",
    tint: "bg-[#C56B4B]/15",
    badgeBg: "bg-[#C56B4B] text-[#F4EBDD]",
    motion: "animate-pulse",
    icon: "sweat",
  },
  surprised: {
    label: "Surprised",
    ring: "border-[#E8B45B] ring-2 ring-[#FFE59E]/85",
    tint: "bg-[#FFE59E]/15",
    badgeBg: "bg-[#E8B45B] text-[#141E30]",
    motion: "animate-bounce",
    icon: "shock",
  },
  angry: {
    label: "Angry",
    ring: "border-[#B83B2E] ring-2 ring-[#C56B4B]/85",
    tint: "bg-[#B83B2E]/22",
    badgeBg: "bg-[#9E2A22] text-[#FFE59E]",
    motion: "animate-pulse",
    icon: "anger",
  },
};

function normalizeMood(mood) {
  const key = String(mood || "warm").toLowerCase().trim();
  return MOOD_META[key] ? key : "warm";
}

function MoodOverlayIcon({ icon }) {
  if (icon === "tear") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#76C7D8] drop-shadow" aria-hidden="true">
        <path
          d="M12 3C12 3 6.5 10.2 6.5 14.5C6.5 17.6 8.9 20 12 20C15.1 20 17.5 17.6 17.5 14.5C17.5 10.2 12 3 12 3Z"
          fill="currentColor"
          stroke="#141E30"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  if (icon === "sparkle" || icon === "laugh") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#FFE59E] drop-shadow" aria-hidden="true">
        <path
          d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2Z"
          fill="currentColor"
          stroke="#141E30"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  if (icon === "shock") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#FFE59E] drop-shadow" aria-hidden="true">
        <path
          d="M12 4V14M12 18.5V19.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (icon === "sweat") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#A7E2F0] drop-shadow" aria-hidden="true">
        <path
          d="M15 4C15 4 11 9.5 11 12.6C11 14.8 12.8 16.6 15 16.6C17.2 16.6 19 14.8 19 12.6C19 9.5 15 4 15 4Z"
          fill="currentColor"
          stroke="#141E30"
          strokeWidth="1.3"
        />
      </svg>
    );
  }
  if (icon === "anger") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#FF8C66] drop-shadow" aria-hidden="true">
        <path
          d="M6 6L10 10M18 6L14 10M6 18L10 14M18 18L14 14"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (icon === "question") {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#FFE59E] drop-shadow" aria-hidden="true">
        <path
          d="M9.5 8.5C9.5 6.8 10.6 5.6 12.3 5.6C14 5.6 15.1 6.7 15.1 8.1C15.1 9.5 13.7 10.2 12.6 11.1C12 11.6 11.8 12.3 11.8 13.2M11.8 17.5V18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#E8B45B] drop-shadow" aria-hidden="true">
      <circle cx="12" cy="12" r="5" fill="currentColor" />
    </svg>
  );
}

function VillagerIllustration({ speaker, moodKey }) {
  const lower = String(speaker || "").toLowerCase();
  const isChildOrGirl = /amina|salma|nadiya|sana|hiker/i.test(lower);
  const scarfColor = /salma|ranger/i.test(lower)
    ? "#5E7347"
    : /tariq|elder|captain/i.test(lower)
    ? "#3E7180"
    : isChildOrGirl
    ? "#C56B4B"
    : "#9E5E36";

  const isSad = moodKey === "sad" || moodKey === "crying";
  const isHappy = moodKey === "happy" || moodKey === "laughing" || moodKey === "excited" || moodKey === "relieved" || moodKey === "warm";
  const isAngry = moodKey === "angry" || moodKey === "determined";
  const isShock = moodKey === "fear" || moodKey === "surprised" || moodKey === "worried" || moodKey === "nervous";

  const mouthPath =
    moodKey === "laughing"
      ? "M20 34 Q26 41 32 34 Z"
      : isHappy
      ? "M20 34 Q26 39 32 34"
      : isSad
      ? "M20 37 Q26 33 32 37"
      : isShock
      ? "M23 35 A3 3 0 1 1 29 35 A3 3 0 1 1 23 35"
      : "M21 35 Q26 36 31 35";

  return (
    <svg viewBox="0 0 52 52" className="w-full h-full bg-[#EAD4B0]" aria-hidden="true">
      <circle cx="26" cy="26" r="24" fill="#F4EBDD" opacity="0.55" />
      <path d="M10 52 C10 41 42 41 42 52 Z" fill={scarfColor} />
      <circle cx="26" cy="24" r="11.5" fill="#DCAE92" />
      {isChildOrGirl ? (
        <path d="M14 23 C14 13 38 13 38 23 C36 16 16 16 14 23 Z" fill="#3B241A" />
      ) : (
        <path d="M15 21 C15 12 37 12 37 21 C34 17 18 17 15 21 Z" fill="#2A1E17" />
      )}
      {/* Eyebrows */}
      {isAngry ? (
        <>
          <path d="M18 19 L23 21" stroke="#2A1E17" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M34 19 L29 21" stroke="#2A1E17" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : isSad || isShock ? (
        <>
          <path d="M18 21 L23 19" stroke="#2A1E17" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M34 21 L29 19" stroke="#2A1E17" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : null}
      {/* Eyes */}
      <circle cx="21.5" cy="23.5" r={isShock ? "2.1" : "1.6"} fill="#141E30" />
      <circle cx="30.5" cy="23.5" r={isShock ? "2.1" : "1.6"} fill="#141E30" />
      {moodKey === "crying" && (
        <>
          <circle cx="21" cy="27.5" r="1.4" fill="#76C7D8" />
          <circle cx="31" cy="27.5" r="1.4" fill="#76C7D8" />
        </>
      )}
      {/* Mouth */}
      <path
        d={mouthPath}
        fill={moodKey === "laughing" || isShock ? "#8A241E" : "none"}
        stroke="#2A1E17"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ExpressivePortrait({
  speaker = "Burka Avenger",
  mood = "warm",
  isSpeaking = false,
  className = "",
}) {
  const [failed, setFailed] = useState(false);
  const isHero = speaker === "Burka Avenger" || speaker === "Heroine";
  const isMiko = speaker === "Miko";
  const src = isHero ? ASSETS.heroinePortrait : isMiko ? ASSETS.mikoPortrait : null;
  const moodKey = normalizeMood(mood);
  const meta = MOOD_META[moodKey];

  return (
    <div className={`relative shrink-0 flex flex-col items-center gap-1 ${className}`}>
      <div
        className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 shadow-md ${meta.ring} ${
          isSpeaking ? "scale-[1.03]" : ""
        }`}
      >
        <div className={`w-full h-full ${meta.motion}`}>
          {src && !failed ? (
            <img
              src={src}
              alt={isHero ? "Burka Avenger" : speaker}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <VillagerIllustration speaker={speaker} moodKey={moodKey} />
          )}
        </div>

        <div className={`pointer-events-none absolute inset-0 ${meta.tint}`} aria-hidden="true" />

        {/* Subtle Mood Icon in Top-Right Corner */}
        <div
          className="pointer-events-none absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#141E30]/80 flex items-center justify-center shadow"
          aria-hidden="true"
        >
          <MoodOverlayIcon icon={meta.icon} />
        </div>

        {/* Active Speech Indicator Bars */}
        {isSpeaking && (
          <div
            className="pointer-events-none absolute bottom-0.5 left-1 flex items-end gap-0.5 bg-[#141E30]/75 px-1 py-0.5 rounded"
            aria-hidden="true"
          >
            <span className="w-0.5 h-2 bg-[#E8B45B] animate-pulse" />
            <span className="w-0.5 h-3 bg-[#FFE59E] animate-bounce" />
            <span className="w-0.5 h-1.5 bg-[#E8B45B] animate-pulse" />
          </div>
        )}
      </div>

      <span
        className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider leading-tight shadow-sm ${meta.badgeBg}`}
      >
        {meta.label}
      </span>
    </div>
  );
}
