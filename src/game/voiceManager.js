// Character Voice Engine for JurniPop
// Uses separate pre-rendered neural voice audio tracks (`public/audio/voices/*.mp3`)
// so Burka Avenger (warm, expressive woman) and Miko (bright, lively young child)
// have two genuinely distinct vocal identities across every browser and OS.
// Falls back to browser SpeechSynthesis or Text-Only mode only if an audio file is unavailable.

import { soundFX } from "./soundEffects.js";
import { getVoiceAssetUrl, VOICE_AUDIO_MANIFEST } from "../data/voiceManifest.js";

const FEMALE_TOKENS = [
  "female",
  "woman",
  "girl",
  "#female",
  "google us english",
  "ava",
  "emma",
  "jenny",
  "aria",
  "sonia",
  "libby",
  "maisie",
  "michelle",
  "clara",
  "samantha",
  "victoria",
  "karen",
  "zira",
  "hazel",
  "susan",
  "moira",
  "tessa",
  "fiona",
  "serena",
  "kate",
  "natasha",
  "veena",
  "allison",
  "zoe",
  "joelle",
  "martha",
  "catherine",
  "nicky",
  "kathy",
  "shelley",
  "flo",
  "grandma",
  "heera",
  "priya",
  "neerja",
  "sfg#female",
];

const MALE_TOKENS = [
  "male",
  "man",
  "boy",
  "#male",
  "daniel",
  "david",
  "guy",
  "ryan",
  "alex",
  "fred",
  "george",
  "mark",
  "james",
  "oliver",
  "arthur",
  "thomas",
  "liam",
  "rishi",
  "aaron",
  "gordon",
  "evan",
  "nathan",
  "tom",
  "andrew",
  "brian",
  "christopher",
  "eric",
  "roger",
  "steffan",
  "connor",
  "william",
  "eddy",
  "reed",
  "rocko",
  "grandpa",
  "junior",
  "albert",
  "ralph",
  "bruce",
  "prabhat",
  "ravi",
  "hemant",
  "en-gb-x-rjs",
  "en-gb-x-gbd",
  "en-us-x-tpd",
  "en-us-x-iom",
];

function containsToken(haystack, token) {
  if (token.startsWith("#") || token.includes("-") || token.includes(" ")) {
    return haystack.includes(token);
  }
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i").test(haystack);
}

export function classifyVoiceGender(voice) {
  if (!voice) return "unknown";
  const hay = `${voice.name || ""} ${voice.voiceURI || ""}`.toLowerCase();
  const isFemale = FEMALE_TOKENS.some((t) => containsToken(hay, t));
  const isMale = MALE_TOKENS.some((t) => containsToken(hay, t));

  if (isFemale && !isMale) return "female";
  if (isMale && !isFemale) return "male";
  if (hay.includes("female")) return "female";
  if (/\bmale\b/.test(hay)) return "male";
  return "unknown";
}

function rankVoiceForCharacter(voice, role) {
  const hay = `${voice.name || ""} ${voice.voiceURI || ""}`.toLowerCase();
  const lang = (voice.lang || "").toLowerCase();
  const gender = classifyVoiceGender(voice);

  let score = 0;
  if (lang.startsWith("en")) score += 50;
  if (lang === "en-gb" || lang === "en-us" || lang === "en-in" || lang === "en-au") score += 14;
  if (hay.includes("natural") || hay.includes("neural") || hay.includes("online")) score += 26;
  if (hay.includes("google") || hay.includes("microsoft") || hay.includes("apple")) score += 10;

  if (role === "heroine") {
    if (gender === "female") score += 120;
    else if (gender === "male") score -= 180;
    else score -= 10;

    if (
      ["ava", "aria", "sonia", "samantha", "victoria", "google uk english female", "jenny", "karen"].some((p) =>
        containsToken(hay, p)
      )
    ) {
      score += 22;
    }
  } else {
    if (gender === "male") score += 120;
    else if (gender === "female") score -= 180;
    else score -= 10;

    if (
      ["ryan", "liam", "guy", "andrew", "aaron", "junior", "rishi", "oliver", "google uk english male", "daniel", "alex"].some((p) =>
        containsToken(hay, p)
      )
    ) {
      score += 22;
    }
  }

  return score;
}

function cleanSpeechText(raw, speaker, mood = "") {
  let text = String(raw || "")
    .replace(/\[([A-Za-z0-9 /]+)\]/g, "$1")
    .replace(/->/g, " then ")
    .replace(/\s+/g, " ")
    .trim();

  if (mood === "crying" || mood === "sad" || mood === "worried") {
    text = text.replace(/—/g, "... ").replace(/,\s*/g, "... ");
  } else if (speaker === "Heroine" || speaker === "Burka Avenger") {
    text = text.replace(/—/g, ", ");
  } else if (speaker === "Miko") {
    text = text.replace(/—/g, "! ");
  } else {
    text = text.replace(/—/g, ", ");
  }
  return text;
}

class VoiceManager {
  constructor() {
    this.voiceVolume = 0.9;
    this.muted = false;
    this.voiceMuted = false;
    this.textOnlyDialogue = false;
    this.companionEnabled = true;
    this.heroineVoiceURI = "";
    this.mikoVoiceURI = "";

    this.voices = [];
    this.heroineVoice = null;
    this.mikoVoice = null;
    this.npcFemaleVoice = null;
    this.npcMaleVoice = null;

    this.activeAudio = null;
    this.activeUtterance = null;
    this.fallbackTimer = null;
    this.watchdogTimer = null;
    this.activeToken = 0;
    this.listeners = new Set();

    if (this.isSpeechSupported()) {
      this.refreshVoices();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", () => this.refreshVoices());
      } else {
        window.speechSynthesis.onvoiceschanged = () => this.refreshVoices();
      }
    }
  }

  hasPrerecordedLibrary() {
    return Object.keys(VOICE_AUDIO_MANIFEST).length > 0;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notifyListeners() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  isSpeechSupported() {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.SpeechSynthesisUtterance === "function"
    );
  }

  refreshVoices() {
    if (!this.isSpeechSupported()) return;
    const all = window.speechSynthesis.getVoices() || [];
    if (!all.length) return;

    const english = all.filter((v) => (v.lang || "").toLowerCase().startsWith("en"));
    const pool = english.length ? english : all;
    this.voices = pool;

    const femaleSorted = [...pool].sort(
      (a, b) => rankVoiceForCharacter(b, "heroine") - rankVoiceForCharacter(a, "heroine")
    );
    const maleSorted = [...pool].sort(
      (a, b) => rankVoiceForCharacter(b, "miko") - rankVoiceForCharacter(a, "miko")
    );

    const manualHeroine = this.heroineVoiceURI
      ? pool.find((v) => v.voiceURI === this.heroineVoiceURI)
      : null;
    this.heroineVoice = manualHeroine || femaleSorted[0] || pool[0] || null;

    const manualMiko = this.mikoVoiceURI
      ? pool.find((v) => v.voiceURI === this.mikoVoiceURI)
      : null;

    if (manualMiko) {
      this.mikoVoice = manualMiko;
    } else {
      const confirmedMale = maleSorted.find(
        (v) =>
          v.voiceURI !== this.heroineVoice?.voiceURI &&
          classifyVoiceGender(v) === "male"
      );
      const anyDistinctVoice = maleSorted.find(
        (v) => v.voiceURI !== this.heroineVoice?.voiceURI
      );
      this.mikoVoice = confirmedMale || anyDistinctVoice || maleSorted[0] || pool[0] || null;
    }

    this.npcFemaleVoice =
      femaleSorted.find((v) => v.voiceURI !== this.heroineVoice?.voiceURI) || this.heroineVoice;
    this.npcMaleVoice =
      maleSorted.find((v) => v.voiceURI !== this.mikoVoice?.voiceURI) || this.mikoVoice;

    this.notifyListeners();
  }

  configure({
    voiceVolume,
    muted,
    voiceMuted,
    textOnlyDialogue,
    companionMode,
    companionEnabled,
    heroineVoiceURI,
    mikoVoiceURI,
  } = {}) {
    if (typeof voiceVolume === "number") {
      this.voiceVolume = Math.max(0, Math.min(1, voiceVolume));
      if (this.activeAudio) {
        this.activeAudio.volume = this.muted || this.voiceMuted ? 0 : this.voiceVolume;
      }
    }
    if (typeof muted === "boolean") this.muted = muted;
    if (typeof voiceMuted === "boolean") this.voiceMuted = voiceMuted;
    if (typeof textOnlyDialogue === "boolean") this.textOnlyDialogue = textOnlyDialogue;
    if (typeof companionEnabled === "boolean") {
      this.companionEnabled = companionEnabled;
    } else if (companionMode === "solo" || companionMode === "companion") {
      this.companionEnabled = companionMode !== "solo";
    }
    let voiceSelectionChanged = false;
    if (typeof heroineVoiceURI === "string" && heroineVoiceURI !== this.heroineVoiceURI) {
      this.heroineVoiceURI = heroineVoiceURI;
      voiceSelectionChanged = true;
    }
    if (typeof mikoVoiceURI === "string" && mikoVoiceURI !== this.mikoVoiceURI) {
      this.mikoVoiceURI = mikoVoiceURI;
      voiceSelectionChanged = true;
    }
    if (voiceSelectionChanged) {
      this.refreshVoices();
    }

    if (this.muted || this.voiceMuted || this.textOnlyDialogue) {
      this.stopSpeechOnly();
    }
  }

  stopSpeechOnly() {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.onplay = null;
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.src = "";
      } catch {
        // Ignore
      }
      this.activeAudio = null;
    }
    if (this.activeUtterance) {
      try {
        this.activeUtterance.onstart = null;
        this.activeUtterance.onend = null;
        this.activeUtterance.onerror = null;
      } catch {
        // Ignore
      }
      this.activeUtterance = null;
    }
    if (this.isSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  stop() {
    this.activeToken += 1;
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    this.stopSpeechOnly();
  }

  isSpeaking() {
    if (this.activeAudio) return true;
    if (this.activeUtterance) return true;
    if (this.isSpeechSupported()) {
      try {
        return Boolean(window.speechSynthesis.speaking);
      } catch {
        return false;
      }
    }
    return false;
  }

  inferMood(line) {
    if (line?.mood) return String(line.mood).toLowerCase();
    const t = String(line?.text || line?.line || "").toLowerCase();
    if (t.includes("cry") || t.includes("sob") || t.includes("poor ")) return "sad";
    if (t.includes("uh-oh") || t.includes("spooky") || t.includes("careful") || t.includes("scary")) return "fear";
    if (t.includes("haha") || t.includes("boing") || t.includes("middle name")) return "laughing";
    if (t.includes("stop right") || t.includes("not fair") || t.includes("how dare")) return "angry";
    if (t.includes("whoa") || t.includes("?!") || t.includes("secret")) return "surprised";
    if (t.includes("?")) return "curious";
    if (t.includes("!")) return "excited";
    return "composed";
  }

  applyMoodInflection(basePitch, baseRate, mood, isChild = false) {
    let pitch = basePitch;
    let rate = baseRate;
    if (mood === "laughing" || mood === "playful" || mood === "humor") {
      pitch += isChild ? 0.1 : 0.09;
      rate += 0.08;
    } else if (mood === "happy" || mood === "excited") {
      pitch += 0.07;
      rate += 0.06;
    } else if (mood === "crying" || mood === "sad") {
      pitch -= 0.08;
      rate -= 0.14;
    } else if (mood === "worried" || mood === "concerned") {
      pitch -= 0.04;
      rate -= 0.07;
    } else if (mood === "angry") {
      pitch -= 0.06;
      rate += 0.08;
    } else if (mood === "fear" || mood === "nervous") {
      pitch += 0.1;
      rate += 0.11;
    } else if (mood === "surprised") {
      pitch += 0.12;
      rate += 0.08;
    } else if (mood === "determined" || mood === "confident" || mood === "courage") {
      pitch -= 0.01;
      rate += 0.04;
    } else if (mood === "relieved" || mood === "warm") {
      pitch += 0.03;
      rate -= 0.02;
    } else if (mood === "curious") {
      pitch += 0.04;
    }
    return {
      pitch: Math.max(0.65, Math.min(1.65, pitch)),
      rate: Math.max(0.74, Math.min(1.38, rate)),
    };
  }

  getSpeakerProfile(lineOrSpeaker) {
    const line =
      typeof lineOrSpeaker === "string"
        ? { speaker: lineOrSpeaker, text: "" }
        : lineOrSpeaker || {};
    const speaker = String(line.speaker || "");
    const mood = this.inferMood(line);

    if (speaker === "Heroine" || speaker === "Burka Avenger") {
      const gender = classifyVoiceGender(this.heroineVoice);
      const basePitch = gender === "male" ? 1.1 : 1.03;
      const baseRate = 1.03;
      const { pitch, rate } = this.applyMoodInflection(basePitch, baseRate, mood, false);
      return { voice: this.heroineVoice, pitch, rate };
    }

    if (speaker === "Miko") {
      const gender = classifyVoiceGender(this.mikoVoice);
      const basePitch = gender === "female" ? 1.12 : 1.17;
      const baseRate = 1.12;
      const { pitch, rate } = this.applyMoodInflection(basePitch, baseRate, mood, true);
      return { voice: this.mikoVoice, pitch, rate };
    }

    if (speaker.includes("Hamza") || speaker.includes("Zain")) {
      const target = this.npcFemaleVoice || this.mikoVoice;
      const gender = classifyVoiceGender(target);
      const basePitch = gender === "female" ? 1.08 : 1.12;
      const { pitch, rate } = this.applyMoodInflection(basePitch, 1.08, mood, true);
      return { voice: target, pitch, rate };
    }

    if (
      speaker.includes("Amina") ||
      speaker.includes("Sara") ||
      speaker.includes("Nida") ||
      speaker.includes("Salma") ||
      speaker.includes("Nadia") ||
      speaker.includes("Bano")
    ) {
      const targetVoice = this.npcFemaleVoice || this.heroineVoice;
      const gender = classifyVoiceGender(targetVoice);
      const basePitch = gender === "male" ? 1.08 : 1.02;
      const { pitch, rate } = this.applyMoodInflection(basePitch, 1.02, mood, false);
      return { voice: targetVoice, pitch, rate };
    }

    if (speaker.includes("Elder") || speaker.includes("Priest") || speaker.includes("Keeper")) {
      const targetVoice = this.npcMaleVoice || this.mikoVoice;
      const gender = classifyVoiceGender(targetVoice);
      const basePitch = gender === "female" ? 0.89 : 0.91;
      const { pitch, rate } = this.applyMoodInflection(basePitch, 0.96, mood, false);
      return { voice: targetVoice, pitch, rate };
    }

    const maleVoice = this.npcMaleVoice || this.mikoVoice;
    const maleGender = classifyVoiceGender(maleVoice);
    const basePitch = maleGender === "female" ? 0.93 : 0.96;
    const { pitch, rate } = this.applyMoodInflection(basePitch, 1.02, mood, false);
    return { voice: maleVoice, pitch, rate };
  }

  getVoiceDiagnostics() {
    if (this.isSpeechSupported() && !this.voices.length) {
      this.refreshVoices();
    }
    const usingPrerecordedLibrary = this.hasPrerecordedLibrary();
    const heroineGender = usingPrerecordedLibrary
      ? "female"
      : classifyVoiceGender(this.heroineVoice);
    const mikoGender = usingPrerecordedLibrary
      ? "child"
      : classifyVoiceGender(this.mikoVoice);
    const sameURI =
      !this.heroineVoice ||
      !this.mikoVoice ||
      this.heroineVoice.voiceURI === this.mikoVoice.voiceURI;

    const distinctVoiceIdentities = usingPrerecordedLibrary
      ? true
      : !sameURI &&
        (heroineGender !== mikoGender || (heroineGender === "female" && mikoGender === "male"));

    return {
      usingPrerecordedLibrary,
      prerecordedCount: Object.keys(VOICE_AUDIO_MANIFEST).length,
      supported: usingPrerecordedLibrary || this.isSpeechSupported(),
      totalEnglishVoices: this.voices.length,
      heroineVoiceName: usingPrerecordedLibrary
        ? "Clear Burka Avenger Voice"
        : this.heroineVoice?.name || "Device Default",
      heroineVoiceURI: this.heroineVoice?.voiceURI || "",
      heroineGender,
      mikoVoiceName: usingPrerecordedLibrary
        ? "Bright Young Child Voice"
        : this.mikoVoice?.name || "Device Default",
      mikoVoiceURI: this.mikoVoice?.voiceURI || "",
      mikoGender,
      distinctVoiceIdentities,
      availableVoices: this.voices.map((v) => ({
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        gender: classifyVoiceGender(v),
      })),
    };
  }

  getEngineStatus(line = null) {
    const diag = this.getVoiceDiagnostics();
    const rawText = line?.text || line?.line || "";
    const hasAudioAsset =
      Boolean(line?.audioUrl) ||
      Boolean(line && getVoiceAssetUrl(line.speaker, rawText)) ||
      (!line && diag.usingPrerecordedLibrary);

    if (this.muted || this.voiceMuted || this.textOnlyDialogue) {
      return {
        mode: "text-only",
        label: "Text-Only Mode",
        isAudible: false,
        ...diag,
      };
    }

    if (hasAudioAsset) {
      return {
        mode: "prerecorded",
        label: "Built-in Character Voices",
        isAudible: true,
        ...diag,
      };
    }

    if (!this.isSpeechSupported()) {
      return {
        mode: "text-only",
        label: "Text-Only Mode",
        isAudible: false,
        ...diag,
      };
    }

    return {
      mode: "speech-synthesis",
      label: diag.distinctVoiceIdentities
        ? "Device Speech (Two Voices)"
        : "Device Speech (One Voice)",
      isAudible: true,
      ...diag,
    };
  }

  speakLine(line, { onStart, onComplete } = {}) {
    this.stop();
    const token = this.activeToken;
    const rawText = line?.text || line?.line || "";

    if (!line || !rawText || (!this.companionEnabled && line.speaker === "Miko")) {
      onComplete?.();
      return { mode: "text-only" };
    }

    const resolvedMood = this.inferMood(line);
    const spokenText = cleanSpeechText(rawText, line.speaker, resolvedMood);
    const wordCount = spokenText.split(/\s+/).filter(Boolean).length;
    const readMs = Math.max(2100, Math.min(5400, 1100 + wordCount * 215));

    if (!this.muted && !this.voiceMuted && !this.textOnlyDialogue) {
      soundFX.playEmotionCue?.(line.speaker, resolvedMood, this.voiceVolume);
    }

    const finish = () => {
      if (token !== this.activeToken) return;
      if (this.fallbackTimer) {
        clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
      if (this.watchdogTimer) {
        clearTimeout(this.watchdogTimer);
        this.watchdogTimer = null;
      }
      onComplete?.();
    };

    const audioOff = this.muted || this.voiceMuted || this.textOnlyDialogue;
    const resolvedAudioUrl = line.audioUrl || getVoiceAssetUrl(line.speaker, rawText);

    // 1. Dedicated pre-rendered character voice recording (.mp3)
    if (resolvedAudioUrl && !audioOff && typeof Audio !== "undefined") {
      try {
        const audio = new Audio(resolvedAudioUrl);
        audio.preload = "auto";
        audio.volume = this.voiceVolume;
        this.activeAudio = audio;
        let settled = false;

        audio.onplay = () => {
          if (token === this.activeToken) onStart?.("prerecorded");
        };

        audio.onended = () => {
          if (settled || token !== this.activeToken) return;
          settled = true;
          this.activeAudio = null;
          this.fallbackTimer = setTimeout(finish, 160);
        };

        audio.onerror = () => {
          if (settled || token !== this.activeToken) return;
          settled = true;
          this.activeAudio = null;
          this.speakWithSynthesisOrText(line, spokenText, readMs, token, onStart, finish);
        };

        this.watchdogTimer = setTimeout(() => {
          if (!settled && token === this.activeToken) {
            settled = true;
            this.activeAudio = null;
            finish();
          }
        }, 16000);

        audio.play().catch(() => {
          if (settled || token !== this.activeToken) return;
          settled = true;
          this.activeAudio = null;
          this.speakWithSynthesisOrText(line, spokenText, readMs, token, onStart, finish);
        });
        return { mode: "prerecorded", audioUrl: resolvedAudioUrl };
      } catch {
        // Fall through cleanly
      }
    }

    if (audioOff || !this.isSpeechSupported()) {
      onStart?.("text-only");
      this.fallbackTimer = setTimeout(finish, readMs);
      return { mode: "text-only" };
    }

    return this.speakWithSynthesisOrText(line, spokenText, readMs, token, onStart, finish);
  }

  speakWithSynthesisOrText(line, spokenText, readMs, token, onStart, finish) {
    if (!this.isSpeechSupported() || this.muted || this.voiceMuted || this.textOnlyDialogue) {
      onStart?.("text-only");
      this.fallbackTimer = setTimeout(finish, readMs);
      return { mode: "text-only" };
    }

    try {
      this.refreshVoices();
      const profile = this.getSpeakerProfile(line);
      const utter = new window.SpeechSynthesisUtterance(spokenText);
      if (profile.voice) utter.voice = profile.voice;
      utter.lang = profile.voice?.lang || "en-US";
      utter.pitch = Math.max(0.5, Math.min(2, profile.pitch));
      utter.rate = Math.max(0.5, Math.min(2, profile.rate));
      utter.volume = this.voiceVolume;

      this.activeUtterance = utter;
      let settled = false;

      utter.onstart = () => {
        if (token === this.activeToken) onStart?.("speech-synthesis");
      };

      utter.onend = () => {
        if (settled || token !== this.activeToken) return;
        settled = true;
        this.activeUtterance = null;
        this.fallbackTimer = setTimeout(finish, 185);
      };

      utter.onerror = () => {
        if (settled || token !== this.activeToken) return;
        settled = true;
        this.activeUtterance = null;
        onStart?.("text-only");
        this.fallbackTimer = setTimeout(finish, Math.max(1650, readMs * 0.7));
      };

      this.watchdogTimer = setTimeout(() => {
        if (!settled && token === this.activeToken) {
          settled = true;
          this.activeUtterance = null;
          finish();
        }
      }, Math.max(7000, readMs + 2400));

      window.speechSynthesis.speak(utter);
      return { mode: "speech-synthesis" };
    } catch {
      onStart?.("text-only");
      this.fallbackTimer = setTimeout(finish, readMs);
      return { mode: "text-only" };
    }
  }

  // Plays either a side-by-side 2-line comparison or a full 4-line conversation
  // between Burka Avenger and Miko using their separate character voices.
  testCharacterVoices({ mode = "conversation", onLineStart, onComplete } = {}) {
    if (this.muted || this.voiceMuted || this.textOnlyDialogue) {
      return { ok: false, mode: "text-only" };
    }
    if (!this.hasPrerecordedLibrary() && !this.isSpeechSupported()) {
      return { ok: false, mode: "text-only" };
    }

    const fullLines = [
      {
        speaker: "Burka Avenger",
        mood: "determined",
        text: "Stay close, Miko! The village needs our help today!",
      },
      {
        speaker: "Miko",
        mood: "nervous",
        text: "Whoa, did you hear that?! Okay, I am right behind you!",
      },
      {
        speaker: "Burka Avenger",
        mood: "warm",
        text: "Watch for traps and look carefully around every corner.",
      },
      {
        speaker: "Miko",
        mood: "playful",
        text: "Haha, I'm super fast! Lead the way!",
      },
    ];

    const lines = mode === "compare" ? fullLines.slice(0, 2) : fullLines;

    const playStep = (idx) => {
      if (idx >= lines.length) {
        onComplete?.();
        return;
      }
      const line = lines[idx];
      onLineStart?.(line, idx, lines.length);
      this.speakLine(line, {
        onComplete: () => playStep(idx + 1),
      });
    };

    playStep(0);
    return {
      ok: true,
      mode: this.hasPrerecordedLibrary() ? "prerecorded" : "speech-synthesis",
      diagnostics: this.getVoiceDiagnostics(),
    };
  }
}

export const voiceManager = new VoiceManager();
