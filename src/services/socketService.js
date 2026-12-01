import { io } from "socket.io-client";
import { getAuthToken } from "./apiClient.js";

const GUEST_HUB_ID_KEY = "jurnipop_hub_guest_id";

function getOrCreateGuestHubId() {
  try {
    const existing = sessionStorage.getItem(GUEST_HUB_ID_KEY);
    if (existing && /^guest_[a-zA-Z0-9_-]{4,24}$/.test(existing)) return existing;
    const next = `guest_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(GUEST_HUB_ID_KEY, next);
    return next;
  } catch {
    return `guest_${Math.random().toString(36).slice(2, 10)}`;
  }
}

class WorldHubSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Set();
    this.players = new Map();
    this.selfUserId = null;
    this.roomId = "gulzar-plaza";
    this.status = "disconnected"; // disconnected | connecting | connected | error
    this.lastError = "";
    this.lastConnectMeta = { username: "", avatar: null };
    this.disconnectTimer = null;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitChange(eventName = "update", payload = null) {
    for (const fn of this.listeners) {
      try {
        fn(eventName, payload, this.getSnapshot());
      } catch {
        // Ignore subscriber error
      }
    }
  }

  getSnapshot() {
    return {
      status: this.status,
      lastError: this.lastError,
      selfUserId: this.selfUserId,
      roomId: this.roomId,
      players: Array.from(this.players.values()),
    };
  }

  buildAuthPayload() {
    const token = getAuthToken();
    const authPayload = {
      roomId: this.roomId || "gulzar-plaza",
      guestId: getOrCreateGuestHubId(),
      username: this.lastConnectMeta.username || undefined,
      avatar: this.lastConnectMeta.avatar || undefined,
    };
    if (token) {
      authPayload.token = token;
    }
    return authPayload;
  }

  cancelPendingDisconnect() {
    if (this.disconnectTimer) {
      clearTimeout(this.disconnectTimer);
      this.disconnectTimer = null;
    }
  }

  scheduleDisconnect(delayMs = 90) {
    this.cancelPendingDisconnect();
    this.disconnectTimer = setTimeout(() => {
      this.disconnectTimer = null;
      this.disconnect();
    }, delayMs);
  }

  connect({ username = "", avatar = null, roomId = "gulzar-plaza" } = {}) {
    this.cancelPendingDisconnect();
    const nextRoom = roomId || this.roomId || "gulzar-plaza";
    const sameIdentity =
      this.socket &&
      this.lastConnectMeta.username === (username || "");

    this.lastConnectMeta = {
      username: username || "",
      avatar: avatar || this.lastConnectMeta.avatar || null,
    };
    this.roomId = nextRoom;

    if (sameIdentity && (this.socket.connected || this.socket.active)) {
      this.socket.auth = this.buildAuthPayload();
      if (this.socket.connected) {
        this.status = "connected";
        this.emitChange("status");
      }
      return this.socket;
    }

    this.disconnect();

    this.roomId = nextRoom;
    this.status = "connecting";
    this.lastError = "";
    this.emitChange("status");

    const socket = io("/", {
      path: "/socket.io",
      withCredentials: true,
      auth: this.buildAuthPayload(),
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    this.socket = socket;

    socket.on("connect", () => {
      this.status = "connected";
      this.lastError = "";
      this.emitChange("status");
    });

    socket.io.on("reconnect_attempt", () => {
      socket.auth = this.buildAuthPayload();
      this.status = "connecting";
      this.emitChange("status");
    });

    socket.on("connect_error", (err) => {
      this.status = "error";
      this.lastError = err?.message || "Could not connect to World Hub.";
      this.emitChange("error", this.lastError);
    });

    socket.on("hub:state", (data) => {
      this.selfUserId = data?.selfUserId || null;
      this.roomId = data?.roomId || this.roomId;
      if (this.socket) {
        this.socket.auth = this.buildAuthPayload();
      }
      this.players.clear();
      for (const p of data?.players || []) {
        this.players.set(p.userId, p);
      }
      this.emitChange("hub:state", data);
    });

    socket.on("hub:player_joined", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      if (data?.player?.userId) {
        this.players.set(data.player.userId, data.player);
        this.emitChange("hub:player_joined", data.player);
      }
    });

    socket.on("hub:player_moved", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      const existing = this.players.get(data?.userId);
      if (existing) {
        existing.x = data.x;
        existing.y = data.y;
        existing.dir = data.dir;
        existing.moving = data.moving;
        existing.jumping = Boolean(data.jumping);
        this.emitChange("hub:player_moved", data);
      }
    });

    socket.on("hub:player_gesture", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      const existing = this.players.get(data?.userId);
      if (existing) {
        existing.gesture = data.gesture;
        existing.gestureAt = data.at;
      }
      this.emitChange("hub:player_gesture", data);
    });

    socket.on("hub:player_avatar", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      const existing = this.players.get(data?.userId);
      if (existing && data.avatar) {
        existing.avatar = data.avatar;
        this.emitChange("hub:player_avatar", data);
      }
    });

    socket.on("hub:player_voice", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      const existing = this.players.get(data?.userId);
      if (existing) {
        existing.micEnabled = Boolean(data.micEnabled);
        existing.micMuted = Boolean(data.micMuted);
        existing.deafened = Boolean(data.deafened);
        this.emitChange("hub:player_voice", data);
      }
    });

    socket.on("hub:rtc_offer", (data) => {
      this.emitChange("hub:rtc_offer", data);
    });

    socket.on("hub:rtc_answer", (data) => {
      this.emitChange("hub:rtc_answer", data);
    });

    socket.on("hub:rtc_ice", (data) => {
      this.emitChange("hub:rtc_ice", data);
    });

    socket.on("hub:player_left", (data) => {
      if (data?.roomId && data.roomId !== this.roomId) return;
      if (data?.userId) {
        this.players.delete(data.userId);
        this.emitChange("hub:player_left", data);
      }
    });

    socket.on("disconnect", () => {
      if (this.status !== "error") {
        this.status = "disconnected";
      }
      this.emitChange("status");
    });

    return socket;
  }

  switchRoom(roomId) {
    if (!roomId) return;
    this.roomId = roomId;
    if (this.socket) {
      this.socket.auth = this.buildAuthPayload();
    }
    if (!this.socket?.connected) return;
    this.socket.emit("hub:join_room", { roomId });
  }

  sendMove(x, y, dir, moving, jumping = false) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:move", { x, y, dir, moving, jumping });
  }

  sendGesture(gesture) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:gesture", { gesture });
  }

  sendAvatarUpdate(avatar) {
    this.lastConnectMeta.avatar = avatar || this.lastConnectMeta.avatar;
    if (this.socket) {
      this.socket.auth = this.buildAuthPayload();
    }
    if (!this.socket?.connected) return;
    this.socket.emit("hub:avatar_update", avatar);
  }

  sendVoiceStatus({ micEnabled, micMuted, deafened }) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:voice_status", { micEnabled, micMuted, deafened });
  }

  sendRtcOffer(targetUserId, sdp) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:rtc_offer", { targetUserId, sdp });
  }

  sendRtcAnswer(targetUserId, sdp) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:rtc_answer", { targetUserId, sdp });
  }

  sendRtcIce(targetUserId, candidate) {
    if (!this.socket?.connected) return;
    this.socket.emit("hub:rtc_ice", { targetUserId, candidate });
  }

  disconnect() {
    this.cancelPendingDisconnect();
    if (this.socket) {
      try {
        this.socket.removeAllListeners();
        this.socket.disconnect();
      } catch {
        // Ignore
      }
      this.socket = null;
    }
    this.players.clear();
    this.selfUserId = null;
    this.status = "disconnected";
    this.emitChange("status");
  }
}

export const worldHubSocket = new WorldHubSocketService();
