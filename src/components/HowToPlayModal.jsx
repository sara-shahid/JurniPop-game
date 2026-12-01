import { X, HelpCircle, Keyboard, Heart, Flame, Users, Compass } from "lucide-react";

export default function HowToPlayModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="How to Play JurniPop"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/75 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#E8B45B]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">How to Play JurniPop</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
            aria-label="Close How to Play"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm text-[#2A1E17]/90 leading-relaxed">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#141E30]">
                <Keyboard className="w-4 h-4 text-[#3E7180]" />
                <span>5 Simple Controls</span>
              </div>
              <p className="text-xs">
                <strong>Move:</strong> WASD or Arrow Keys in all directions.<br />
                <strong>Hop / Pull Free:</strong> Space (jump over low fences or pull free from traps).<br />
                <strong>Use / Talk:</strong> E (open chests, ride bikes, pull levers, stop traps, and help people).<br />
                <strong>Sneak / Dash:</strong> Shift to sneak quietly, C for a quick dash.
              </p>
            </div>

            <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#141E30]">
                <Flame className="w-4 h-4 text-[#E8B45B]" />
                <span>Lamp [F] &amp; Pocket Tool [Q]</span>
              </div>
              <p className="text-xs">
                Press <strong>F</strong> to turn on your warm Lamp—find hidden walls, open lotus pads, and melt frost doors.<br />
                Press <strong>Q</strong> to swing from Gold Rope Rings, or toss a Chime Pebble to ring bells and lead away guards or wild boars!
              </p>
            </div>

            <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#141E30]">
                <Heart className="w-4 h-4 text-[#C56B4B]" />
                <span>6 Lands, Swimming &amp; Up to 6 Hearts</span>
              </div>
              <p className="text-xs">
                Walk through mountain gates and piers to explore all <strong>6 lands &amp; 18 missions</strong>. You start with <strong>3 Hearts</strong> and grow up to <strong>6 Hearts</strong> as you advance! From <strong>Level 3</strong> onward, Burka Avenger also learns to <strong>swim</strong> across deep rivers and coves (<strong>C</strong> for quick swim stroke, <strong>Space</strong> to hop onto banks).
              </p>
            </div>

            <div className="rounded-xl bg-white/80 border border-[#1E3046]/20 p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#141E30]">
                <Users className="w-4 h-4 text-[#3E7180]" />
                <span>Solo, Miko &amp; World Hub</span>
              </div>
              <p className="text-xs">
                Play missions <strong>Alone (Solo)</strong> or <strong>With Miko</strong> for the same fair score. Visit the live <strong>Online World Hub</strong> to customize your look and meet real players.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#3E7180]/10 border border-[#3E7180]/30 p-4 flex items-start gap-3 text-xs text-[#141E17]">
            <Compass className="w-4 h-4 text-[#3E7180] shrink-0 mt-0.5" />
            <span>
              Press <strong>H</strong> anytime to open <strong>Help Me</strong> for 3 levels of free step-by-step hints, a map spot highlight, and <strong>Rescue Keys</strong> (earned from badges and clearing lands) to skip one tough obstacle when stuck. Press <strong>M</strong> for the <strong>Valley Atlas</strong> or <strong>J</strong> for your <strong>Clue Book</strong>!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
