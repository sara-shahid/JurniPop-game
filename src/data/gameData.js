import titleBazaarImg from "../assets/images/title_bazaar_night_1795245174707.jpg";
import heroinePortraitImg from "../assets/images/heroine_portrait_1795245174780.jpg";
import mikoPortraitImg from "../assets/images/miko_portrait_1795245173726.jpg";

export const ASSETS = {
  titleBackdrop: titleBazaarImg,
  heroinePortrait: heroinePortraitImg,
  mikoPortrait: mikoPortraitImg,
};

export const PALETTE = {
  midnightNavy: "#182536",
  slateBlue: "#26394A",
  petrolTeal: "#3E7180",
  terracotta: "#C56B4B",
  antiqueGold: "#E8B45B",
  sage: "#8FB7A6",
  warmIvory: "#F4EBDD",
};

export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Easy",
    subtitle: "Story-first exploration",
    guardSpeed: 72,
    detectionFillRate: 22,
    detectionDecayRate: 36,
    visionRange: 205,
    visionAngleDeg: 38,
    hintFrequency: "Generous",
    description:
      "Slower night watch patrols, forgiving detection meter, and proactive clues from Miko.",
  },
  medium: {
    id: "medium",
    label: "Medium",
    subtitle: "Balanced adventure",
    guardSpeed: 112,
    detectionFillRate: 38,
    detectionDecayRate: 25,
    visionRange: 255,
    visionAngleDeg: 44,
    hintFrequency: "Balanced",
    description:
      "Standard bazaar stealth tension, deliberate rooftop platforming, and guided hints on request.",
  },
  hard: {
    id: "hard",
    label: "Hard",
    subtitle: "Master infiltrator",
    guardSpeed: 152,
    detectionFillRate: 58,
    detectionDecayRate: 18,
    visionRange: 305,
    visionAngleDeg: 50,
    hintFrequency: "Minimal",
    description:
      "Brisk patrol sweeps, rapid detection, and terse field observations from Miko.",
  },
};

export const CLUES = [
  {
    id: "m1_soot_receipt",
    mission: 1,
    title: "Charred Oil Receipt",
    location: "Bazaar Awning Rooftop",
    requiresFanoos: false,
    summary:
      "Stamped with a crescent-gear seal from Godown No. 3. Every brasswick and mustard-oil cask in the lane was bought out at dusk.",
    mikoNote:
      "That crescent stamp belongs to the old harbor warehouse. Someone wanted the whole street dark tonight.",
  },
  {
    id: "m1_broken_brass",
    mission: 1,
    title: "Bent Fanoos Bracket",
    location: "Clocktower Ridge",
    requiresFanoos: false,
    summary:
      "Pried cleanly from its wrought-iron hook with an iron lever—never snapped by the monsoon wind.",
    mikoNote:
      "Whoever took the street lanterns had tools, timing, and a cart waiting below.",
  },
  {
    id: "m2_dyed_fabric",
    mission: 2,
    title: "Indigo Ledger Tally",
    location: "Shadowed Cloth Alcove",
    requiresFanoos: true,
    summary:
      "Revealed only under your Fanoos flame: chalk tally reading '14 brass fanoos — haul through Gate 3 before midnight bell.'",
    mikoNote:
      "Good thing your Fanoos caught that chalk mark. Without light, that wall looked completely blank!",
  },
  {
    id: "m2_guard_orders",
    mission: 2,
    title: "Night Watch Shift Orders",
    location: "Beyond the Locked Brass Gate",
    requiresFanoos: false,
    summary:
      "Signed by 'The Collector': keep weavers indoors, patrol the cloth bazaar, and impound any stray brass lanterns.",
    mikoNote:
      "The guards aren't looking for thieves—they're guarding the theft itself. The trail leads straight to the Godown.",
  },
  {
    id: "m3_mural_glyph",
    mission: 3,
    title: "Hidden Conduit Blueprint",
    location: "Dark Godown Pillar",
    requiresFanoos: true,
    summary:
      "Phosphor-ink schematic exposed by the Fanoos: every stolen bazaar lantern is arranged in a ring above a sunken astrolabe chamber.",
    mikoNote:
      "They aren't melting the brass down—they're concentrating the light to unlock something buried beneath the bazaar!",
  },
  {
    id: "m3_master_key",
    mission: 3,
    title: "The Collector's Vault Ledger",
    location: "Deep Godown Sanctuary",
    requiresFanoos: false,
    summary:
      "Final manifest confirming all 14 bazaar lanterns are intact inside the sunken astrolabe hall, ready to be returned to the city.",
    mikoNote:
      "Every single fanoos accounted for! Pull the vault seal and let's bring light back to the bazaar.",
  },
];

export const MISSIONS = [
  {
    id: 1,
    code: "Mission 1",
    title: "Rooftops and Rickshaws",
    urduSign: "بازارِ نور",
    subtitle: "Traverse the moonlit rooftops above the parked rickshaw lane.",
    briefing:
      "Fourteen brass lanterns vanished from the old bazaar before nightfall. Scale the sandstone awnings, test your Rescue Line across the alley gap, and gather the first clues.",
    requiredClues: ["m1_soot_receipt", "m1_broken_brass"],
    requiresSwitch: false,
    hints: {
      easy: [
        "Use A/D or Arrow keys to move, and Space or W to leap between rooftops.",
        "Walk near the glowing gold Anchor Ring and press Q (or E) to swing across the wide alley with your Rescue Line!",
        "Check both the lower awning near the truck-art rickshaw and the far ridge for your two clues.",
      ],
      medium: [
        "Mind the alley drop between rooftops—your Rescue Line [Q] hooks onto brass rings overhead.",
        "Light the brass brazier checkpoint midway so any fall returns you safely nearby.",
      ],
      hard: [
        "Watch your footing on narrow ledges and grapple cleanly with [Q] at the edge.",
      ],
    },
  },
  {
    id: 2,
    code: "Mission 2",
    title: "The Locked Cloth Lane",
    urduSign: "پارچہ گلی",
    subtitle: "Slip past the night watchman and unlock the brass bazaar gate.",
    briefing:
      "The merchants' cloth lane is cordoned off by an iron lattice gate and a patrolling watchman. Crouch inside draped fabric alcoves [S] to stay unseen, ignite your Fanoos [F] to reveal hidden chalk notes, and throw the pulley switch.",
    requiredClues: ["m2_dyed_fabric", "m2_guard_orders"],
    requiresSwitch: true,
    hints: {
      easy: [
        "Hold or tap S (or Down Arrow) inside the draped cloth alcoves to hide completely from the guard's lantern beam.",
        "Press F to light your Fanoos near the glowing teal mark on the wall to reveal the hidden chalk clue!",
        "Pull the brass counterweight switch [E] on the upper catwalk to open the locked iron gate.",
      ],
      medium: [
        "Time your move when the watchman turns away. Cloth alcoves hide you while crouched [S].",
        "One clue is hidden in phosphor chalk—shine your Fanoos [F] along the shadowed stone wall.",
      ],
      hard: [
        "Stay out of the guard's cone and use Fanoos [F] only briefly near the hidden inscription.",
      ],
    },
  },
  {
    id: 3,
    code: "Mission 3",
    title: "The Godown Stretch",
    urduSign: "گودام ۳",
    subtitle: "Cross the dark warehouse rafters and uncover the fate of the lanterns.",
    briefing:
      "Inside the unlit harbor godown, shadows swallow the beams and rafters. Keep your Fanoos [F] lit to spot hidden rune stepping-marks and wall blueprints, evade the patrol, swing across the loading chasm, and unseal the vault.",
    requiredClues: ["m3_mural_glyph", "m3_master_key"],
    requiresSwitch: true,
    hints: {
      easy: [
        "It's pitch dark inside the godown—press F to turn on your Fanoos so hidden rafters and rune clues appear!",
        "Use hiding crates [S] when guards sweep their lanterns across the warehouse floor.",
        "Pull the vault valve switch [E] and swing across the final chasm with your Rescue Line [Q].",
      ],
      medium: [
        "Your Fanoos [F] reveals spectral plank bridges and hidden wall blueprints in the darkness.",
        "Sneak past both warehouse sentries using crate alcoves [S], then unlock the vault gate.",
      ],
      hard: [
        "Balance Fanoos visibility with stealth timing—reach the upper rafters and trigger the vault switch.",
      ],
    },
  },
];

export function getMissionById(id) {
  return MISSIONS.find((m) => m.id === id) || MISSIONS[0];
}

export function getClueById(id) {
  return CLUES.find((c) => c.id === id) || null;
}
