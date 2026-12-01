// Lightweight browser Gamepad API helper with deadzone + edge-triggered action buttons

export class GamepadController {
  constructor() {
    this.prevButtons = [];
  }

  poll() {
    const empty = {
      connected: false,
      moveX: 0,
      moveY: 0,
      sneak: false,
      justPressed: {
        jump: false,
        interact: false,
        dash: false,
        fanoos: false,
        grapple: false,
        distract: false,
        pocketTool: false,
        pause: false,
      },
    };
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") {
      return empty;
    }

    const pads = navigator.getGamepads();
    let pad = null;
    if (pads) {
      for (let i = 0; i < pads.length; i += 1) {
        if (pads[i] && pads[i].connected) {
          pad = pads[i];
          break;
        }
      }
    }
    if (!pad) {
      this.prevButtons = [];
      return empty;
    }

    const deadzone = 0.22;
    let moveX = Number(pad.axes?.[0] || 0);
    let moveY = Number(pad.axes?.[1] || 0);
    if (Math.abs(moveX) < deadzone) moveX = 0;
    if (Math.abs(moveY) < deadzone) moveY = 0;

    // D-pad buttons 12=Up, 13=Down, 14=Left, 15=Right
    const btn = (idx) => Boolean(pad.buttons?.[idx]?.pressed);
    if (btn(14)) moveX = -1;
    else if (btn(15)) moveX = 1;
    if (btn(12)) moveY = -1;
    else if (btn(13)) moveY = 1;

    const just = (idx) => btn(idx) && !this.prevButtons[idx];
    const result = {
      connected: true,
      moveX: Math.max(-1, Math.min(1, moveX)),
      moveY: Math.max(-1, Math.min(1, moveY)),
      sneak: btn(6) || btn(10), // LT or L3
      justPressed: {
        jump: just(0),      // A / Cross
        dash: just(1),      // B / Circle
        interact: just(2),  // X / Square
        fanoos: just(3),    // Y / Triangle
        grapple: just(4),   // LB
        distract: just(5),  // RB
        pocketTool: just(5) || just(4),
        pause: just(9),     // Start
      },
    };

    this.prevButtons = (pad.buttons || []).map((b) => Boolean(b?.pressed));
    return result;
  }
}
