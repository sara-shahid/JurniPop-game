import Heroine from "./Heroine.jsx";
import Miko from "./Miko.jsx";

export default function StartScreen({ onStart }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#111B32] text-[#FFF4DE]">
      {/* CINEMATIC BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Night sky */}
        <div className="absolute inset-0 bg-linear-to-b from-[#10182F] via-[#263B60] to-[#75516A]" />

        {/* Moon */}
        <div className="absolute right-[16%] top-[12%] h-20 w-20 rounded-full bg-[#F4DDAA] shadow-[0_0_65px_20px_rgba(244,221,170,0.17)] sm:h-28 sm:w-28">
          <div className="absolute left-4 top-3 h-5 w-5 rounded-full bg-[#DCC99E]/40" />
          <div className="absolute bottom-5 right-5 h-3 w-3 rounded-full bg-[#DCC99E]/40" />
        </div>

        {/* Distant mountains */}
        <svg
          className="absolute bottom-[18%] h-[55%] w-full"
          viewBox="0 0 1440 500"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
        >
          <path
            d="M0 360 L180 180 L330 310 L520 100 L760 340 L960 160 L1180 320 L1330 190 L1440 300 V500 H0Z"
            fill="#283957"
          />
          <path
            d="M0 420 L220 270 L420 380 L650 210 L890 390 L1120 250 L1440 410 V500 H0Z"
            fill="#1C2D49"
          />
          <path d="M0 450 Q350 380 700 435 T1440 420 V500 H0Z" fill="#182641" />
        </svg>

        {/* Distant architecture */}
        <svg
          className="absolute bottom-[13%] h-[40%] w-full"
          viewBox="0 0 1440 350"
          preserveAspectRatio="xMidYMax slice"
        >
          <g fill="#17243B">
            <path d="M40 350 V180 H105 V350Z" />
            <path d="M25 180 Q72 80 120 180Z" />
            <path d="M125 350 V120 H210 V350Z" />
            <path d="M115 120 Q168 20 220 120Z" />
            <path d="M1100 350 V170 H1180 V350Z" />
            <path d="M1085 170 Q1140 75 1195 170Z" />
            <path d="M1210 350 V110 H1310 V350Z" />
            <path d="M1195 110 Q1260 5 1325 110Z" />
            <path d="M1340 350 V195 H1410 V350Z" />
            <path d="M1325 195 Q1375 105 1425 195Z" />
          </g>

          <g fill="#EBC878" opacity=".65">
            <rect x="57" y="215" width="9" height="18" rx="4" />
            <rect x="83" y="215" width="9" height="18" rx="4" />
            <rect x="151" y="175" width="10" height="18" rx="4" />
            <rect x="178" y="175" width="10" height="18" rx="4" />
            <rect x="1126" y="205" width="10" height="18" rx="4" />
            <rect x="1152" y="205" width="10" height="18" rx="4" />
            <rect x="1245" y="165" width="11" height="20" rx="4" />
            <rect x="1276" y="165" width="11" height="20" rx="4" />
          </g>
        </svg>

        {/* Atmospheric glow */}
        <div className="absolute bottom-[15%] left-1/2 h-40 w-[75%] -translate-x-1/2 rounded-full bg-[#D78A68]/20 blur-[100px]" />

        {/* Foreground landscape */}
        <div className="absolute -bottom-20 left-[-10%] h-55 w-[120%] rounded-[50%] bg-[#101D30] shadow-[0_-20px_70px_rgba(15,25,45,0.4)]" />

        {/* Foreground decorative grass */}
        <svg
          className="absolute bottom-0 h-32 w-full"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
        >
          <path
            d="M0 100 Q200 40 400 100 T800 90 T1200 85 T1440 100 V140 H0Z"
            fill="#0D192B"
          />
          <g stroke="#34475A" strokeWidth="3" opacity=".7">
            <path d="M80 140 Q75 95 55 82 M85 140 Q100 95 115 80" />
            <path d="M1330 140 Q1320 90 1300 75 M1340 140 Q1360 90 1380 75" />
            <path d="M400 140 Q390 110 380 100" />
          </g>
        </svg>

        {/* Atmospheric particles */}
        <div className="absolute left-[12%] top-[35%] h-1.5 w-1.5 animate-pulse rounded-full bg-[#EBC878]" />
        <div className="absolute left-[30%] top-[20%] h-1 w-1 animate-pulse rounded-full bg-[#FFF4DE]" />
        <div className="absolute right-[32%] top-[38%] h-1.5 w-1.5 animate-pulse rounded-full bg-[#EBC878]" />
        <div className="absolute right-[12%] top-[48%] h-1 w-1 animate-pulse rounded-full bg-[#FFF4DE]" />
      </div>

      {/* HEADER */}
      <header className="absolute left-0 top-0 z-30 flex w-full items-center justify-between px-6 py-6 sm:px-12 lg:px-20">
        <div className="flex items-center gap-3">
          <span className="text-3xl text-[#EBC878]">✦</span>
          <span className="text-xl font-black tracking-[0.22em]">JURNIPOP</span>
        </div>

        <span className="hidden text-[10px] tracking-[0.3em] text-[#D8D4CE]/70 sm:block">
          A WORLD WAITING TO BE DISCOVERED
        </span>
      </header>

      {/* MAIN SCENE */}
      <section className="relative z-10 flex min-h-screen flex-col justify-end lg:justify-center">
        {/* Characters */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[105px] top-[95px] flex items-end justify-center lg:bottom-0 lg:top-0">
          {/* Heroine spotlight */}
          <div className="absolute bottom-[7%] left-1/2 h-[350px] w-[350px] -translate-x-1/2 rounded-full bg-[#A8B8D8]/10 blur-[100px] sm:h-[500px] sm:w-[500px]" />

          {/* Heroine */}
          <div className="absolute bottom-0 left-1/2 z-10 h-[390px] w-[250px] -translate-x-[48%] sm:h-[540px] sm:w-[350px] lg:bottom-[2%] lg:left-[59%] lg:h-[650px] lg:w-[420px]">
            <Heroine />
          </div>

          {/* Piko */}
          <div className="absolute bottom-[1%] right-[1%] z-20 h-[215px] w-[155px] sm:right-[8%] sm:h-[285px] sm:w-[205px] lg:bottom-[4%] lg:right-[9%] lg:h-[320px] lg:w-[230px]">
            <Miko />
          </div>
        </div>

        {/* INTRODUCTION */}
        <div className="relative z-30 mb-8 px-7 text-center sm:px-12 lg:absolute lg:left-[7%] lg:top-1/2 lg:mb-0 lg:w-[40%] lg:-translate-y-1/2 lg:text-left">
          <p className="mb-4 text-[10px] font-bold tracking-[0.35em] text-[#EBC878] sm:text-xs">
            ✦ THE ADVENTURE BEGINS ✦
          </p>

          <h1 className="text-6xl font-black leading-[0.88] tracking-[-0.06em] sm:text-7xl lg:text-8xl xl:text-9xl">
            JURNI
            <span className="block mt-2 text-[#EBC878]">
              POP<span className="text-[#E58E61]">!</span>
            </span>
          </h1>

          <div className="mx-auto mt-6 h-[3px] w-16 bg-[#E58E61] lg:mx-0" />

          <p className="mx-auto mt-5 max-w-[340px] text-sm leading-7 text-[#E3DDE0] sm:text-base lg:mx-0">
            A mysterious world. Unexpected challenges. Endless possibilities.
          </p>

          <p className="mt-3 text-xs italic text-[#EBC878]">
            Your story starts with a single step.
          </p>

          <button
            onClick={onStart}
            className="group mt-7 inline-flex items-center gap-5 border border-[#F3D795] bg-[#EBC878] px-8 py-4 text-xs font-black tracking-[0.16em] text-[#18243A] shadow-[0_8px_35px_rgba(235,200,120,0.2)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFF0C9] hover:shadow-[0_12px_40px_rgba(235,200,120,0.35)] active:translate-y-0"
          >
            START ADVENTURE
            <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">
              →
            </span>
          </button>

          <p className="mt-5 text-[9px] tracking-[0.2em] text-white/50">
            PRESS TO ENTER THE WORLD
          </p>
        </div>

        {/* BOTTOM DETAILS */}
        <div className="relative z-30 flex items-center justify-between px-6 py-5 text-[9px] tracking-[0.18em] text-white/40 sm:px-12 lg:absolute lg:bottom-0 lg:w-full lg:px-20">
          <span>JURNIPOP © 2026</span>
          <span>EXPLORE · DISCOVER · EXPERIENCE</span>
        </div>
      </section>
    </main>
  );
}
