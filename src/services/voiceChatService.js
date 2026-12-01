// Real WebRTC Peer-to-Peer Audio Voice Chat Service for JurniPop World Hub
// - Captures mono 48kHz voice with echo cancellation & noise suppression
// - Shapes Opus SDP for crisp speech (never stereo/music encoding)
// - Plays remote audio cleanly through hidden DOM <audio> elements with volume & deafen controls
// - Uses WebAudio AnalyserNode strictly for speaking meter (never routed to speakers)

import { worldHubSocket } from "./socketService.js";

const RTC_CONFIG = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

function optimizeVoiceSdp(sdp) {
  if (!sdp || typeof sdp !== "string") return sdp;
  const lines = sdp.split(/\r\n/);
  const opusPayloads = new Set();

  for (const line of lines) {
    const m = /^a=rtpmap:(\d+)\s+opus\/48000/i.exec(line);
    if (m) opusPayloads.add(m[1]);
  }
  if (!opusPayloads.size) return sdp;

  const out = [];
  const seenFmtp = new Set();

  for (const line of lines) {
    const fm = /^a=fmtp:(\d+)\s+(.*)$/i.exec(line);
    if (fm && opusPayloads.has(fm[1])) {
      const pt = fm[1];
      seenFmtp.add(pt);
      const params = new Map();
      for (const part of fm[2].split(";")) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        const eq = trimmed.indexOf("=");
        if (eq > 0) params.set(trimmed.slice(0, eq), trimmed.slice(eq + 1));
      }
      params.set("stereo", "0");
      params.set("sprop-stereo", "0");
      params.set("useinbandfec", "1");
      params.set("usedtx", "1");
      params.set("maxaveragebitrate", "32000");
      params.set("maxplaybackrate", "48000");
      const merged = Array.from(params.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join(";");
      out.push(`a=fmtp:${pt} ${merged}`);
    } else {
      out.push(line);
    }
  }

  return out.join("\r\n");
}

class WorldHubVoiceService {
  constructor() {
    this.localStream = null;
    this.micEnabled = false;
    this.micMuted = false;
    this.deafened = false;
    this.remoteVolume = 0.9;
    this.permissionError = "";

    this.peers = new Map(); // userId -> { pc, audioEl, remoteStream, analyser, sourceNode, dataArray, pendingIce }
    this.speakingUserIds = new Set();
    this.listeners = new Set();

    this.audioCtx = null;
    this.localSource = null;
    this.localAnalyser = null;
    this.localData = null;
    this.meterTimer = null;
    this.unsubSocket = null;
    this.active = false;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitChange() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch {
        // Ignore subscriber errors
      }
    }
  }

  getSnapshot() {
    return {
      micEnabled: this.micEnabled,
      micMuted: this.micMuted,
      deafened: this.deafened,
      remoteVolume: this.remoteVolume,
      permissionError: this.permissionError,
      speakingUserIds: Array.from(this.speakingUserIds),
      peerCount: this.peers.size,
      supported:
        typeof window !== "undefined" &&
        typeof RTCPeerConnection !== "undefined" &&
        Boolean(navigator?.mediaDevices?.getUserMedia),
    };
  }

  startSession() {
    if (this.active) return;
    this.active = true;

    this.unsubSocket = worldHubSocket.subscribe(async (eventName, payload) => {
      if (!this.active) return;
      if (eventName === "hub:state") {
        this.closeAllPeers();
        const selfId = worldHubSocket.selfUserId;
        if (this.micEnabled && this.localStream) {
          this.broadcastVoiceStatus();
          for (const p of payload?.players || []) {
            if (p.userId && p.userId !== selfId) {
              await this.initiateOfferTo(p.userId);
            }
          }
        }
      } else if (eventName === "hub:player_joined" && payload?.userId) {
        if (this.micEnabled && this.localStream && payload.userId !== worldHubSocket.selfUserId) {
          await this.initiateOfferTo(payload.userId);
        }
      } else if (eventName === "hub:player_left" && payload?.userId) {
        this.closePeer(payload.userId);
      } else if (eventName === "hub:rtc_offer" && payload?.fromUserId) {
        await this.handleIncomingOffer(payload.fromUserId, payload.sdp);
      } else if (eventName === "hub:rtc_answer" && payload?.fromUserId) {
        await this.handleIncomingAnswer(payload.fromUserId, payload.sdp);
      } else if (eventName === "hub:rtc_ice" && payload?.fromUserId) {
        await this.handleIncomingIce(payload.fromUserId, payload.candidate);
      }
    });

    if (!this.meterTimer) {
      this.meterTimer = setInterval(() => this.pollSpeakingLevels(), 140);
    }
  }

  ensureAudioContext() {
    if (typeof window === "undefined") return null;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.audioCtx = new AudioCtx({ sampleRate: 48000 });
      } catch {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  async enableMic() {
    this.permissionError = "";
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      this.permissionError = "Voice chat is not supported in this browser.";
      this.emitChange();
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: { ideal: 1 },
          sampleRate: { ideal: 48000 },
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.stopLocalStreamTracks();
      this.localStream = stream;
      this.micEnabled = true;
      this.micMuted = false;

      // Mark mic track content as speech when supported
      for (const track of stream.getAudioTracks()) {
        if ("contentHint" in track) {
          track.contentHint = "speech";
        }
      }

      // Analyser ONLY (not connected to audioCtx.destination to avoid double playback/feedback)
      const ctx = this.ensureAudioContext();
      if (ctx) {
        try {
          this.localSource?.disconnect();
          this.localSource = ctx.createMediaStreamSource(stream);
          this.localAnalyser = ctx.createAnalyser();
          this.localAnalyser.fftSize = 256;
          this.localData = new Uint8Array(this.localAnalyser.frequencyBinCount);
          this.localSource.connect(this.localAnalyser);
        } catch {
          // Non-fatal if analyser cannot attach
        }
      }

      this.broadcastVoiceStatus();

      const snap = worldHubSocket.getSnapshot();
      for (const p of snap.players || []) {
        if (p.userId && p.userId !== snap.selfUserId) {
          await this.initiateOfferTo(p.userId);
        }
      }

      this.emitChange();
      return true;
    } catch (err) {
      const name = err?.name || "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        this.permissionError = "Microphone permission was blocked. Allow mic access in your browser to talk.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        this.permissionError = "No microphone was found on your device.";
      } else {
        this.permissionError = err?.message || "Could not start your microphone.";
      }
      this.micEnabled = false;
      this.emitChange();
      return false;
    }
  }

  disableMic() {
    this.micEnabled = false;
    this.micMuted = false;
    this.permissionError = "";
    this.speakingUserIds.delete(worldHubSocket.selfUserId);
    this.stopLocalStreamTracks();
    this.broadcastVoiceStatus();

    for (const [peerId, entry] of this.peers.entries()) {
      for (const sender of entry.pc.getSenders()) {
        try {
          if (sender.track) entry.pc.removeTrack(sender);
        } catch {
          // Ignore
        }
      }
      if (!entry.remoteStream) {
        this.closePeer(peerId);
      }
    }

    this.emitChange();
  }

  toggleMicMuted() {
    if (!this.micEnabled || !this.localStream) return;
    this.micMuted = !this.micMuted;
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !this.micMuted;
    }
    if (this.micMuted && worldHubSocket.selfUserId) {
      this.speakingUserIds.delete(worldHubSocket.selfUserId);
    }
    this.broadcastVoiceStatus();
    this.emitChange();
  }

  toggleDeafened() {
    this.deafened = !this.deafened;
    for (const entry of this.peers.values()) {
      if (entry.audioEl) {
        entry.audioEl.muted = this.deafened;
      }
    }
    this.broadcastVoiceStatus();
    this.emitChange();
  }

  setRemoteVolume(value) {
    const clamped = Math.max(0, Math.min(1, Number(value) || 0));
    this.remoteVolume = clamped;
    for (const entry of this.peers.values()) {
      if (entry.audioEl) {
        entry.audioEl.volume = clamped;
      }
    }
    this.emitChange();
  }

  broadcastVoiceStatus() {
    worldHubSocket.sendVoiceStatus({
      micEnabled: this.micEnabled,
      micMuted: this.micMuted,
      deafened: this.deafened,
    });
  }

  createPeerEntry(remoteUserId) {
    let entry = this.peers.get(remoteUserId);
    if (entry) return entry;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    entry = {
      pc,
      audioEl: null,
      remoteStream: null,
      analyser: null,
      sourceNode: null,
      dataArray: null,
      pendingIce: [],
    };
    this.peers.set(remoteUserId, entry);

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        worldHubSocket.sendRtcIce(
          remoteUserId,
          ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate
        );
      }
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams?.[0] || new MediaStream([ev.track]);
      entry.remoteStream = stream;

      if (!entry.audioEl && typeof document !== "undefined") {
        const audio = document.createElement("audio");
        audio.autoplay = true;
        audio.playsInline = true;
        audio.style.display = "none";
        audio.volume = this.remoteVolume;
        audio.muted = this.deafened;
        audio.srcObject = stream;
        document.body?.appendChild(audio);
        entry.audioEl = audio;
        audio.play().catch(() => {});
      } else if (entry.audioEl) {
        entry.audioEl.srcObject = stream;
        entry.audioEl.volume = this.remoteVolume;
        entry.audioEl.muted = this.deafened;
      }

      const ctx = this.ensureAudioContext();
      if (ctx) {
        try {
          entry.sourceNode?.disconnect();
          entry.sourceNode = ctx.createMediaStreamSource(stream);
          entry.analyser = ctx.createAnalyser();
          entry.analyser.fftSize = 256;
          entry.dataArray = new Uint8Array(entry.analyser.frequencyBinCount);
          entry.sourceNode.connect(entry.analyser);
        } catch {
          // Ignore remote analyser failure
        }
      }
      this.emitChange();
    };

    pc.onconnectionstatechange = () => {
      if (["failed", "closed"].includes(pc.connectionState)) {
        this.closePeer(remoteUserId);
      }
    };

    return entry;
  }

  attachLocalTracks(pc) {
    if (!this.localStream || !this.micEnabled) return;
    const existingTracks = new Set(pc.getSenders().map((s) => s.track).filter(Boolean));
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !this.micMuted;
      if (!existingTracks.has(track)) {
        pc.addTrack(track, this.localStream);
      }
    }
  }

  async initiateOfferTo(remoteUserId) {
    if (!this.active || !this.micEnabled || !this.localStream) return;
    try {
      const entry = this.createPeerEntry(remoteUserId);
      this.attachLocalTracks(entry.pc);
      if (entry.pc.signalingState !== "stable") return;
      const offer = await entry.pc.createOffer({ offerToReceiveAudio: true });
      const tunedOffer = {
        type: offer.type,
        sdp: optimizeVoiceSdp(offer.sdp),
      };
      await entry.pc.setLocalDescription(tunedOffer);
      worldHubSocket.sendRtcOffer(remoteUserId, entry.pc.localDescription);
    } catch {
      // Ignore transient signaling failure
    }
  }

  async handleIncomingOffer(fromUserId, sdp) {
    if (!this.active || !sdp) return;
    try {
      const entry = this.createPeerEntry(fromUserId);
      await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      for (const cand of entry.pendingIce) {
        await entry.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
      }
      entry.pendingIce = [];

      if (this.micEnabled && this.localStream) {
        this.attachLocalTracks(entry.pc);
      }
      const answer = await entry.pc.createAnswer();
      const tunedAnswer = {
        type: answer.type,
        sdp: optimizeVoiceSdp(answer.sdp),
      };
      await entry.pc.setLocalDescription(tunedAnswer);
      worldHubSocket.sendRtcAnswer(fromUserId, entry.pc.localDescription);
    } catch {
      // Ignore malformed offer
    }
  }

  async handleIncomingAnswer(fromUserId, sdp) {
    const entry = this.peers.get(fromUserId);
    if (!entry || !sdp) return;
    try {
      if (entry.pc.signalingState === "have-local-offer") {
        await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
        for (const cand of entry.pendingIce) {
          await entry.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
        }
        entry.pendingIce = [];
      }
    } catch {
      // Ignore
    }
  }

  async handleIncomingIce(fromUserId, candidate) {
    const entry = this.peers.get(fromUserId);
    if (!entry || !candidate) return;
    try {
      if (entry.pc.remoteDescription) {
        await entry.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        entry.pendingIce.push(candidate);
      }
    } catch {
      // Ignore invalid ICE candidate
    }
  }

  pollSpeakingLevels() {
    let changed = false;
    const nextSpeaking = new Set();

    const selfId = worldHubSocket.selfUserId;
    if (selfId && this.micEnabled && !this.micMuted && this.localAnalyser && this.localData) {
      this.localAnalyser.getByteFrequencyData(this.localData);
      let sum = 0;
      for (let i = 0; i < this.localData.length; i++) sum += this.localData[i];
      const avg = sum / this.localData.length;
      if (avg > 12) nextSpeaking.add(selfId);
    }

    if (!this.deafened) {
      for (const [userId, entry] of this.peers.entries()) {
        if (entry.analyser && entry.dataArray) {
          entry.analyser.getByteFrequencyData(entry.dataArray);
          let sum = 0;
          for (let i = 0; i < entry.dataArray.length; i++) sum += entry.dataArray[i];
          const avg = sum / entry.dataArray.length;
          if (avg > 12) nextSpeaking.add(userId);
        }
      }
    }

    if (nextSpeaking.size !== this.speakingUserIds.size) {
      changed = true;
    } else {
      for (const id of nextSpeaking) {
        if (!this.speakingUserIds.has(id)) {
          changed = true;
          break;
        }
      }
    }

    if (changed) {
      this.speakingUserIds = nextSpeaking;
      this.emitChange();
    }
  }

  closePeer(userId) {
    const entry = this.peers.get(userId);
    if (!entry) return;
    this.speakingUserIds.delete(userId);
    try {
      entry.sourceNode?.disconnect();
    } catch {}
    if (entry.audioEl) {
      try {
        entry.audioEl.pause();
        entry.audioEl.srcObject = null;
        entry.audioEl.remove();
      } catch {}
    }
    try {
      entry.pc.close();
    } catch {}
    this.peers.delete(userId);
    this.emitChange();
  }

  closeAllPeers() {
    for (const userId of Array.from(this.peers.keys())) {
      this.closePeer(userId);
    }
  }

  stopLocalStreamTracks() {
    try {
      this.localSource?.disconnect();
    } catch {}
    this.localSource = null;
    this.localAnalyser = null;
    this.localData = null;

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        try {
          track.stop();
        } catch {}
      }
      this.localStream = null;
    }
  }

  destroy() {
    this.active = false;
    this.micEnabled = false;
    this.micMuted = false;
    this.deafened = false;
    this.permissionError = "";
    if (this.meterTimer) {
      clearInterval(this.meterTimer);
      this.meterTimer = null;
    }
    this.unsubSocket?.();
    this.unsubSocket = null;
    this.stopLocalStreamTracks();
    this.closeAllPeers();
    this.speakingUserIds.clear();
    if (this.audioCtx) {
      try {
        this.audioCtx.close();
      } catch {}
      this.audioCtx = null;
    }
    this.emitChange();
  }
}

export const voiceChatService = new WorldHubVoiceService();
