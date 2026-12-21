// Zoom-in panels drawn over the room: keypad, dial safe, logbook, photo,
// tide chart, painting, title, help/pause and the dawn win screen.
import { rr, W, H, fmtTime } from "./art.js";
import { LOGBOOK_TEXT, TIDE_TEXT, PHOTO_TEXT } from "./puzzles.js";

function dim(c) { c.fillStyle = "rgba(6,8,16,.62)"; c.fillRect(0, 0, W, H); }
function card(c, x, y, w, h, title) {
  c.fillStyle = "#241a0e"; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = "#c9a24d"; c.lineWidth = 3; rr(c, x, y, w, h, 18); c.stroke();
  c.fillStyle = "#ffe9bd"; c.font = "700 25px Georgia"; c.textAlign = "center";
  c.fillText(title, x + w / 2, y + 44);
  c.fillStyle = "#8a3324"; c.beginPath(); c.arc(x + w - 30, y + 30, 16, 0, 7); c.fill();
  c.fillStyle = "#fff3cf"; c.font = "700 17px Georgia"; c.fillText("✕", x + w - 30, y + 36);
  return { close: { x: x + w - 48, y: y + 12, w: 36, h: 36 } };
}
function lines(c, arr, cx, y, lh = 30, size = 19) {
  c.textAlign = "center";
  arr.forEach((s, i) => {
    c.font = (s.includes("04:12") || s.includes("12 · 12") ? "700 " : "") + size + "px Georgia";
    c.fillStyle = s.includes("04:12") ? "#8a3324" : "#332613";
    c.fillText(s, cx, y + i * lh);
  });
}

export function drawPanel(c, st, t) {
  const p = st.panel; if (!p) return [];
  dim(c);
  const buttons = [];
  if (p === "keypad") {
    const x = 430, y = 96, w = 420, h = 500;
    buttons.push({ id: "close", ...card(c, x, y, w, h, "🔢 KEYPAD LOCK").close });
    c.fillStyle = "#e8d9b0"; c.font = "italic 16px Georgia"; c.textAlign = "center";
    c.fillText("Four digits. The tide chart keeps the time.", x + w / 2, y + 74);
    c.fillStyle = "#101820"; rr(c, x + 70, y + 92, w - 140, 64, 12); c.fill();
    c.strokeStyle = st.flags.trunkOpen ? "#57d98a" : "#c9a24d"; c.lineWidth = 2.6; rr(c, x + 70, y + 92, w - 140, 64, 12); c.stroke();
    c.fillStyle = st.flags.trunkOpen ? "#57d98a" : "#ffd977"; c.font = "700 40px monospace";
    c.fillText(st.flags.trunkOpen ? "OPEN ✓" : st.keypadEntry.padEnd(4, "·").split("").join(" "), x + w / 2, y + 136);
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
    keys.forEach((k, i) => {
      const kx = x + 76 + (i % 3) * 96, ky = y + 178 + Math.floor(i / 3) * 76;
      c.fillStyle = "#33404e"; rr(c, kx, ky, 80, 62, 12); c.fill();
      c.strokeStyle = "#7d93a8"; c.lineWidth = 2; rr(c, kx, ky, 80, 62, 12); c.stroke();
      c.fillStyle = "#fff3cf"; c.font = "700 27px Georgia"; c.fillText(k, kx + 40, ky + 42);
      buttons.push({ id: "key:" + k, x: kx, y: ky, w: 80, h: 62 });
    });
  } else if (p === "dial") {
    const x = 370, y = 110, w = 540, h = 460;
    buttons.push({ id: "close", ...card(c, x, y, w, h, "🎛️ DIAL SAFE").close });
    c.fillStyle = "#e8d9b0"; c.font = "italic 16px Georgia"; c.textAlign = "center";
    c.fillText("Three wheels. Beam, red spine, gold spine.", x + w / 2, y + 74);
    st.dial.forEach((v, i) => {
      const cx = x + 110 + i * 160, cy = y + 216;
      c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(cx, cy, 66, 0, 7); c.fill();
      c.fillStyle = "#6e5218"; c.beginPath(); c.arc(cx, cy, 50, 0, 7); c.fill();
      c.fillStyle = "#ffe9bd"; c.font = "700 15px Georgia";
      for (let n = 0; n < 10; n++) {
        const a = n / 10 * Math.PI * 2 - Math.PI / 2;
        c.fillText(String(n), cx + Math.cos(a) * 58, cy + Math.sin(a) * 58 + 5);
      }
      c.font = "700 44px Georgia"; c.fillText(String(v), cx, cy + 16);
      c.fillStyle = "#8a3324"; c.beginPath();
      c.moveTo(cx - 10, cy - 84); c.lineTo(cx + 10, cy - 84); c.lineTo(cx, cy - 68); c.closePath(); c.fill();
      for (const [id, dy, glyph] of [["dial-:" + i, 96, "−"], ["dial+:" + i, -128, "+"]]) {
        c.fillStyle = "#33404e"; rr(c, cx - 34, cy + dy, 68, 44, 11); c.fill();
        c.strokeStyle = "#7d93a8"; c.lineWidth = 2; rr(c, cx - 34, cy + dy, 68, 44, 11); c.stroke();
        c.fillStyle = "#fff3cf"; c.font = "700 26px Georgia"; c.fillText(glyph, cx, cy + dy + 32);
        buttons.push({ id, x: cx - 34, y: cy + dy, w: 68, h: 44 });
      }
    });
    c.fillStyle = st.flags.safeOpen ? "#8df0b2" : "#e8d9b0"; c.font = "700 19px Georgia";
    c.fillText(st.flags.safeOpen ? "CLUNK — the safe swings open. The prism is yours 🔷" : "Turn each wheel with + and −", x + w / 2, y + h - 30);
  } else if (p === "logbook" || p === "tide" || p === "photo" || p === "painting") {
    const titles = { logbook: "📖 THE KEEPER'S LOGBOOK", tide: "🌊 TIDE CHART — KARANG BIRU", photo: "🖼️ FRAMED PHOTO", painting: "🎨 THE PAINTING" };
    const x = 330, y = 128, w = 620, h = 430;
    buttons.push({ id: "close", ...card(c, x, y, w, h, titles[p]).close });
    c.fillStyle = "#efe3c2"; rr(c, x + 36, y + 66, w - 72, h - 116, 10); c.fill();
    c.strokeStyle = "#b8a678"; c.lineWidth = 2; rr(c, x + 36, y + 66, w - 72, h - 116, 10); c.stroke();
    if (p === "logbook") lines(c, LOGBOOK_TEXT, x + w / 2, y + 128, 36, 20);
    if (p === "tide") lines(c, TIDE_TEXT, x + w / 2, y + 140, 42, 22);
    if (p === "photo") {
      c.fillStyle = "#cfe0ea"; rr(c, x + 210, y + 92, 200, 150, 8); c.fill();
      c.fillStyle = "#37505e"; c.beginPath(); c.arc(x + 272, y + 152, 30, 0, 7); c.arc(x + 340, y + 152, 30, 0, 7); c.fill();
      c.fillStyle = "#e8b921"; c.fillRect(x + 242, y + 186, 60, 56); c.fillStyle = "#a83a4a"; c.fillRect(x + 312, y + 186, 60, 56);
      lines(c, PHOTO_TEXT, x + w / 2, y + 292, 34, 19);
    }
    if (p === "painting") {
      c.fillStyle = "#16294d"; rr(c, x + 110, y + 88, 400, 210, 8); c.fill();
      c.fillStyle = "rgba(255,232,160,.85)";
      c.beginPath(); c.moveTo(x + 216, y + 150); c.lineTo(x + 492, y + 104); c.lineTo(x + 492, y + 196); c.closePath(); c.fill();
      c.fillStyle = "#e8e2d2"; c.beginPath();
      c.moveTo(x + 188, y + 292); c.lineTo(x + 202, y + 152); c.lineTo(x + 232, y + 152); c.lineTo(x + 246, y + 292); c.closePath(); c.fill();
      c.fillStyle = "#a83a2a"; c.fillRect(x + 198, y + 196, 38, 26); c.fillRect(x + 192, y + 244, 50, 26);
      c.fillStyle = "#ffd977"; c.beginPath(); c.arc(x + 217, y + 146, 13, 0, 7); c.fill();
      c.fillStyle = "#ffe9bd"; c.font = "700 40px Georgia"; c.textAlign = "center"; c.fillText("7", x + 462, y + 160);
      lines(c, ["The painted beam sweeps past a brass 7.", "Red book spine: 3 · Gold book spine: 9.", "Something hollow hides behind this frame…"], x + w / 2, y + 336, 32, 18);
    }
  } else if (p === "help") {
    const x = 340, y = 104, w = 600, h = 500;
    buttons.push({ id: "close", ...card(c, x, y, w, h, "⏸ PAUSED — HOW TO PLAY").close });
    c.fillStyle = "#f2e6cc"; c.font = "19px Georgia"; c.textAlign = "left";
    const rows = [
      "You are locked in the lighthouse lamp-room.",
      "Relight the great lamp before dawn — a ship",
      "is feeling for the reef in the storm.",
      "",
      "• Click anything that glows on hover.",
      "• Found items wait in the inventory bar.",
      "• Select an item, then click where to use it.",
      "• Three locks guard the door: brass padlock,",
      "  keypad, and dial. Every clue is in plain sight.",
      "• 💡 Hint gives a gentle nudge, never a fail.",
      "",
      "Keys:  Esc close · M mute · R restart · H hint",
    ];
    rows.forEach((s, i) => c.fillText(s, x + 56, y + 104 + i * 31));
  }
  return buttons;
}

export function drawTitle(c, st, t) {
  dim(c);
  const x = 290, y = 74, w = 700, h = 540;
  c.fillStyle = "rgba(24,17,8,.94)"; rr(c, x, y, w, h, 22); c.fill();
  c.strokeStyle = "#c9a24d"; c.lineWidth = 3; rr(c, x, y, w, h, 22); c.stroke();
  c.textAlign = "center";
  c.font = "54px serif"; c.fillText("🗼", x + w / 2, y + 84);
  c.fillStyle = "#ffe9bd"; c.font = "700 52px Georgia";
  c.fillText("LENTERA TERAKHIR", x + w / 2, y + 148);
  c.font = "italic 23px Georgia"; c.fillStyle = "#e8d9b0";
  c.fillText("The Lighthouse Keeper's Room", x + w / 2, y + 186);
  c.font = "19.5px Georgia"; c.fillStyle = "#f2e6cc";
  const story = [
    "Midnight. The keeper has vanished, the great lamp is dark,",
    "and the iron door has clicked shut behind you —",
    "three locks deep: brass, keypad, and dial.",
    "",
    "A ship is out there in the storm, feeling for the reef.",
    "Search the room, read what the keeper left in plain sight,",
    "and relight the lamp before dawn.",
  ];
  story.forEach((s, i) => c.fillText(s, x + w / 2, y + 238 + i * 30));
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  c.save(); c.translate(x + w / 2, y + 492); c.scale(pulse, pulse);
  c.fillStyle = "#8a5a1c"; rr(c, -150, -34, 300, 68, 34); c.fill();
  c.strokeStyle = "#ffd977"; c.lineWidth = 3; rr(c, -150, -34, 300, 68, 34); c.stroke();
  c.fillStyle = "#fff3cf"; c.font = "700 27px Georgia"; c.fillText("▶  START — LIGHT THE LAMP", 0, 10);
  c.restore();
  c.font = "italic 15px Georgia"; c.fillStyle = "#cdbfa3";
  c.fillText("mouse + keyboard · hints if you want them · no fail state, only dawn", x + w / 2, y + h - 18);
  return [{ id: "start", x: x + w / 2 - 160, y: y + 452, w: 320, h: 80 }];
}

export function drawWin(c, st, t) {
  if (st.winT < 0.55) return [];
  const a = Math.min(1, (st.winT - 0.55) / 0.5);
  c.save(); c.globalAlpha = a;
  const x = 330, y = 118, w = 620, h = 452;
  c.fillStyle = "rgba(24,17,8,.95)"; rr(c, x, y, w, h, 22); c.fill();
  c.strokeStyle = "#ffd977"; c.lineWidth = 3; rr(c, x, y, w, h, 22); c.stroke();
  c.textAlign = "center";
  c.font = "46px serif"; c.fillText("🌅", x + w / 2, y + 72);
  c.fillStyle = "#ffe9bd"; c.font = "700 42px Georgia";
  c.fillText("THE LAMP IS LIT!", x + w / 2, y + 128);
  c.font = "20px Georgia"; c.fillStyle = "#f2e6cc";
  const rows = [
    "The beam sweeps the reef. A ship's horn answers,",
    "grateful, from beyond the rain. One by one —",
    "clunk, clunk, clunk — the three locks let go,",
    "and dawn pours through the open door.",
    "",
    `⏱ Time ${fmtTime(st.elapsed)}    ·    moves ${st.moves}    ·    hints ${st.hintsUsed}`,
  ];
  rows.forEach((s, i) => c.fillText(s, x + w / 2, y + 176 + i * 31));
  const stars = st.hintsUsed === 0 && st.elapsed < 420 ? 3 : st.hintsUsed <= 3 ? 2 : 1;
  c.font = "52px serif";
  c.fillText("★".repeat(stars) + "☆".repeat(3 - stars), x + w / 2, y + 396);
  c.fillStyle = "#8a5a1c"; rr(c, x + w / 2 - 130, y + h - 62, 260, 48, 24); c.fill();
  c.strokeStyle = "#ffd977"; c.lineWidth = 2.4; rr(c, x + w / 2 - 130, y + h - 62, 260, 48, 24); c.stroke();
  c.fillStyle = "#fff3cf"; c.font = "700 20px Georgia";
  c.fillText("↺ PLAY AGAIN (R)", x + w / 2, y + h - 30);
  c.restore();
  return [{ id: "restart", x: x + w / 2 - 130, y: y + h - 62, w: 260, h: 48 }];
}
