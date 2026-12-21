// Lentera Terakhir — game state, hotspots, puzzle logic, input, screenshots.
import { drawRoom, W, H } from "./art.js";
import { drawPanel, drawTitle, drawWin } from "./panels.js";
import { ITEMS, HINTS, hintFor, WRONG_ITEM, KEYPAD_CODE, DIAL_CODE } from "./puzzles.js";
import { ensureAudio, setMuted, isMuted, sfx } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1) || 1;
const shot = params.get("shot") || "";

function freshState() {
  return {
    seed, mode: "title", panel: null, inventory: [], selected: null,
    keypadEntry: "", dial: [0, 0, 0], moves: 0, hintsUsed: 0, hintStep: 0,
    elapsed: 0, startedAt: null, message: "", messageUntil: 0,
    lightning: 0, nextBolt: 4, winT: 0, wrongIdx: 0, paused: false,
    flags: {
      gotKey: false, drawerOpen: false, readLog: false, readTide: false,
      padlockOpen: false, trunkOpen: false, gotCrank: false, gotOil: false,
      paintingMoved: false, safeOpen: false, gotPrism: false,
      prismIn: false, oilIn: false, crankIn: false, lampLit: false, won: false,
    },
  };
}
let st = freshState();
let hoverId = null, panelButtons = [], frozenT = null;

const HOTSPOTS = [
  { id: "raincoat", x: 958, y: 322, w: 112, h: 252, label: s => s.flags.gotKey ? "Keeper's raincoat" : "Yellow raincoat — check the pocket" },
  { id: "desk", x: 52, y: 452, w: 330, h: 150, label: s => s.flags.drawerOpen ? "Desk drawer (open)" : "Desk — locked drawer" },
  { id: "logbook", x: 144, y: 408, w: 130, h: 50, label: () => "Open logbook" },
  { id: "photo", x: 80, y: 380, w: 60, h: 72, label: () => "Framed wedding photo" },
  { id: "bookshelf", x: 36, y: 84, w: 196, h: 292, label: () => "Bookshelf — red 3, gold 9" },
  { id: "window", x: 448, y: 40, w: 196, h: 360, label: () => "Arched window — storm & ship" },
  { id: "tide", x: 638, y: 240, w: 136, h: 156, label: () => "Tide chart — HIGH 04:12" },
  { id: "clock", x: 656, y: 76, w: 112, h: 112, label: () => "Wall clock, stopped at 11:47" },
  { id: "painting", x: 778, y: 70, w: 196, h: 156, label: s => s.flags.paintingMoved ? "Dial safe behind the painting" : "Painting — beam past the 7" },
  { id: "trunk", x: 648, y: 492, w: 196, h: 104, label: s => s.flags.trunkOpen ? "Open trunk" : "Trunk — keypad lock" },
  { id: "keypad", x: 1094, y: 292, w: 132, h: 88, label: () => "Door keypad lock" },
  { id: "diallock", x: 1094, y: 426, w: 132, h: 88, label: () => "Door dial lock" },
  { id: "padlock", x: 1094, y: 158, w: 132, h: 88, label: s => s.flags.padlockOpen ? "Brass padlock — open ✓" : "Brass padlock" },
  { id: "lamp", x: 452, y: 356, w: 190, h: 252, label: s => s.flags.won ? "The great lamp — lit! 🌅" : "The great lamp mechanism" },
  { id: "stove", x: 880, y: 392, w: 100, h: 214, label: () => "Little stove, still warm" },
  { id: "cat", x: 796, y: 566, w: 112, h: 52, label: () => "Sleeping cat" },
  { id: "door", x: 1076, y: 74, w: 168, h: 522, label: s => s.flags.won ? "The door stands open" : "Iron door — three locks" },
];

function say(msg, secs = 4.2) { st.message = msg; st.messageUntil = performance.now() / 1000 + secs; }
function give(id) {
  if (!st.inventory.includes(id)) st.inventory.push(id);
  sfx.pickup();
}
function startGame() {
  ensureAudio();
  if (st.mode === "title") { st.mode = "play"; st.startedAt = performance.now(); say("Locked in. Three locks, one dark lamp, a ship in the storm…"); }
}
function restart() {
  const keepMode = "play";
  st = freshState(); st.mode = keepMode; st.startedAt = performance.now();
  say("A new night. The raincoat drips by the door…");
  sfx.click();
}
function useHint() {
  if (st.mode !== "play" || st.flags.won) return;
  ensureAudio();
  const idx = Math.min(HINTS.length - 1, Math.max(hintFor(st), st.hintStep));
  st.hintStep = idx + 1; st.hintsUsed++;
  say("💡 " + HINTS[idx], 6);
  sfx.beep(3);
}
function wrongItem() { say(WRONG_ITEM[st.wrongIdx++ % WRONG_ITEM.length]); sfx.denied(); }

function tryWin() {
  const f = st.flags;
  if (f.prismIn && f.oilIn && f.crankIn && !f.won) {
    f.lampLit = true; f.won = true; st.winT = 0;
    f.padlockOpen = true;
    sfx.crank(); setTimeout(() => sfx.ignite(), 700);
    setTimeout(() => { sfx.clunk(); }, 1300);
    setTimeout(() => { sfx.clunk(); }, 1750);
    setTimeout(() => { sfx.clunk(); sfx.horn(); }, 2200);
    setTimeout(() => { sfx.win(); sfx.gull(); }, 2800);
    say("The lamp catches — beam over the reef, horn answering, locks letting go…", 7);
  }
}

function clickHotspot(id) {
  if (st.mode !== "play" || st.flags.won) return;
  ensureAudio(); st.moves++;
  const f = st.flags, sel = st.selected;
  // Item use first when something is selected and the target is a mechanism.
  if (sel && ["desk", "lamp", "padlock", "trunk", "painting"].includes(id)) {
    if (id === "desk" && sel === "brassKey" && !f.drawerOpen) return openDrawer();
    if (id === "padlock" && sel === "brassKey" && !f.padlockOpen) {
      f.padlockOpen = true; st.selected = null; sfx.unlock();
      return say("CLUNK — the brass padlock springs open. Lock 1 of 3 ✓ (The drawer still wants this key.)");
    }
    if (id === "lamp") return fitLamp(sel);
    if (!(id === "desk" && f.drawerOpen)) return wrongItem();
  }
  switch (id) {
    case "raincoat":
      if (!f.gotKey) { f.gotKey = true; give("brassKey"); sfx.keyJingle(); say("In the raincoat pocket: a Brass Key 🗝️, still warm."); }
      else say("The yellow raincoat drips quietly. Pocket empty now.");
      break;
    case "desk":
      if (f.drawerOpen) { st.panel = "logbook"; f.readLog = true; sfx.page(); }
      else if (st.inventory.includes("brassKey")) openDrawer();
      else { say("Locked. A small brass keyhole — the keeper kept the key close."); sfx.denied(); }
      break;
    case "logbook": st.panel = "logbook"; f.readLog = true; sfx.page(); break;
    case "photo": st.panel = "photo"; sfx.page(); break;
    case "tide": st.panel = "tide"; f.readTide = true; sfx.page(); break;
    case "clock": say("Stopped at 11:47 — the minute the keeper vanished."); sfx.click(); break;
    case "bookshelf": say("Leaning books, a ship in a bottle… two spines are numbered: red 3, gold 9."); sfx.click(); break;
    case "window": say("Rain, reef, and a ship's light feeling for safe water. Hurry, gently."); sfx.thunder(); st.lightning = 1; break;
    case "painting":
      if (!f.paintingMoved) { st.panel = "painting"; sfx.page(); }
      else if (!f.safeOpen) { st.panel = "dial"; sfx.dialClick(); }
      else say("The safe stands open and empty. The prism is yours.");
      break;
    case "trunk":
      if (!f.trunkOpen) { st.panel = "keypad"; sfx.beep(2); }
      else if (!f.gotCrank || !f.gotOil) {
        if (!f.gotCrank) { f.gotCrank = true; give("crank"); }
        if (!f.gotOil) { f.gotOil = true; give("oilCan"); }
        say("From the trunk: Crank Handle ⚙️ and a full Oil Can 🛢️.");
      } else say("The trunk holds only the smell of machine oil now.");
      break;
    case "keypad":
      if (f.trunkOpen) say("Keypad lock open ✓ — 0412, the high-tide hour.");
      else { st.panel = "keypad"; sfx.beep(2); }
      break;
    case "diallock":
      if (f.safeOpen) say("Dial lock open ✓ — 7 · 3 · 9, beam and book spines.");
      else if (f.paintingMoved) { st.panel = "dial"; sfx.dialClick(); }
      else say("A rotating dial. Its twin hides behind the painting…");
      break;
    case "padlock":
      if (f.padlockOpen) say("Brass padlock open ✓. Two locks to go.");
      else if (st.inventory.includes("brassKey")) {
        f.padlockOpen = true; sfx.unlock();
        say("CLUNK — the brass padlock springs open. Lock 1 of 3 ✓");
      } else { say("A heavy brass padlock. Somewhere, a brass key."); sfx.denied(); }
      break;
    case "lamp": {
      const missing = [];
      if (!f.prismIn) missing.push(st.inventory.includes("prism") ? "fit the prism (select it, click lamp)" : "a prism");
      if (!f.oilIn) missing.push(st.inventory.includes("oilCan") ? "pour the oil (select it, click lamp)" : "oil");
      if (!f.crankIn) missing.push(st.inventory.includes("crank") ? "fit the crank (select it, click lamp)" : "a crank");
      if (missing.length === 0) tryWin();
      else say("The great lamp needs: " + missing.join(" · ") + ".");
      sfx.click();
      break;
    }
    case "stove": say("The little stove ticks and crackles, keeping the room kind."); sfx.crackle(); break;
    case "cat": say("The cat purrs in its sleep, unbothered by locks."); sfx.purr(); break;
    case "door": {
      const n = [f.padlockOpen, f.trunkOpen, f.safeOpen].filter(Boolean).length;
      say(n === 3 ? "All three locks open — but the lamp must burn before dawn lets you out." :
        `Riveted iron, ${n} of 3 locks open. The lamp is the real key.`);
      sfx.clunk();
      break;
    }
  }
}
function openDrawer() {
  const f = st.flags;
  f.drawerOpen = true; st.selected = null; sfx.unlock();
  if (!st.inventory.includes("tornChart")) give("tornChart");
  st.panel = "logbook"; f.readLog = true;
  say("The drawer opens: the logbook, and a Torn Chart 🗺️ — “04:12, mind the tide.”");
}
function fitLamp(sel) {
  const f = st.flags;
  if (sel === "prism" && !f.prismIn) { f.prismIn = true; st.selected = null; sfx.unlock(); say("The prism seats with a glassy click 🔷."); }
  else if (sel === "oilCan" && !f.oilIn) { f.oilIn = true; st.selected = null; sfx.pickup(); say("Oil glugs into the reservoir. The gauge rises 🛢️."); }
  else if (sel === "crank" && !f.crankIn) { f.crankIn = true; st.selected = null; sfx.clunk(); say("The crank handle locks onto its shaft ⚙️."); }
  else return wrongItem();
  if (f.prismIn && f.oilIn && f.crankIn) say("Prism, oil, crank — all fitted. Click the lamp to crank it alight!", 6);
}

function pressKey(k) {
  const f = st.flags;
  if (f.trunkOpen) return;
  if (k === "C") { st.keypadEntry = ""; sfx.beep(1); return; }
  if (k === "⌫") { st.keypadEntry = st.keypadEntry.slice(0, -1); sfx.beep(1); return; }
  if (st.keypadEntry.length >= 4) return;
  st.keypadEntry += k; sfx.beep(Number(k));
  if (st.keypadEntry.length === 4) {
    if (st.keypadEntry === KEYPAD_CODE) {
      f.trunkOpen = true; st.moves++; sfx.unlock(); setTimeout(() => sfx.clunk(), 250);
      say("BEEP-BEEP — 0412! Keypad lock open ✓ and the trunk pops. Lock 2 of 3.", 6);
      setTimeout(() => { if (st.panel === "keypad") st.panel = null; }, 900);
    } else {
      sfx.denied(); say("Wrong code — the keypad blinks red. (The tide chart knows.)");
      setTimeout(() => { st.keypadEntry = ""; }, 650);
    }
  }
}
function turnDial(i, d) {
  if (st.flags.safeOpen) return;
  st.dial[i] = (st.dial[i] + d + 10) % 10; sfx.dialClick();
  if (st.dial.every((v, j) => v === DIAL_CODE[j])) {
    st.flags.safeOpen = true; st.moves++; sfx.unlock(); setTimeout(() => sfx.clunk(), 250);
    if (!st.flags.gotPrism) { st.flags.gotPrism = true; give("prism"); }
    say("7 · 3 · 9 — CLUNK. Dial lock open ✓ The safe holds the Lamp Prism 🔷.", 6);
    setTimeout(() => { if (st.panel === "dial") st.panel = null; }, 1100);
  }
}
function panelAction(id) {
  ensureAudio();
  if (id === "close") {
    if (st.panel === "painting" && !st.flags.paintingMoved) {
      st.flags.paintingMoved = true;
      say("The painting swings aside — a dial safe! Click it to turn the wheels.");
      sfx.clunk();
    }
    st.panel = null; sfx.click();
  }
  else if (id === "start") startGame();
  else if (id === "restart") restart();
  else if (id.startsWith("key:")) pressKey(id.slice(4));
  else if (id.startsWith("dial+:")) turnDial(Number(id.slice(6)), 1);
  else if (id.startsWith("dial-:")) turnDial(Number(id.slice(6)), -1);
}

// ---- screenshot staging (deterministic, ?shot=…&seed=1) ----
function stageShot(name) {
  frozenT = 12.5;
  if (name === "title") { st.mode = "title"; return; }
  st.mode = "play"; st.startedAt = performance.now() - 214000; st.elapsed = 214;
  st.moves = 14; st.hintsUsed = 1;
  const f = st.flags;
  f.gotKey = true; f.drawerOpen = true; f.readLog = true; f.readTide = true; f.padlockOpen = true;
  st.inventory = ["brassKey", "tornChart"];
  if (name === "room") {
    f.trunkOpen = true; f.gotCrank = true; f.gotOil = true;
    st.inventory = ["brassKey", "tornChart", "crank", "oilCan"];
    st.selected = "crank";
    say("Keypad open ✓ — crank and oil from the trunk. The painting hides a dial safe…", 999);
  } else if (name === "keypad") {
    st.keypadEntry = "041"; st.panel = "keypad";
    say("High tide 04:12 — one digit to go.", 999);
  } else if (name === "win") {
    f.trunkOpen = true; f.gotCrank = true; f.gotOil = true; f.paintingMoved = true;
    f.safeOpen = true; f.gotPrism = true; f.prismIn = true; f.oilIn = true; f.crankIn = true;
    f.lampLit = true; f.won = true; st.winT = 0.45; st.elapsed = 386; st.moves = 23;
    st.inventory = ["brassKey", "tornChart", "crank", "oilCan", "prism"];
    say("The lamp catches — beam over the reef, horn answering, locks letting go…", 999);
  }
}
if (shot) stageShot(shot);

// ---- input ----
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
function inventoryAt(p) {
  if (p.y < 644) return null;
  const ids = Object.keys(ITEMS);
  for (let i = 0; i < ids.length; i++) {
    const r = { x: 268 + i * 150, y: 652, w: 138, h: 60 };
    if (inRect(p, r)) return ids[i];
  }
  return null;
}
canvas.addEventListener("pointermove", e => {
  const p = toGame(e);
  const hs = [...HOTSPOTS].reverse().find(h => inRect(p, h));
  hoverId = hs ? hs.id : null;
  canvas.style.cursor = (panelButtons.some(b => inRect(p, b)) || inventoryAt(p) || hs) ? "pointer" : "default";
});
canvas.addEventListener("pointerdown", e => {
  ensureAudio();
  const p = toGame(e);
  const btn = panelButtons.find(b => inRect(p, b));
  if (btn) return panelAction(btn.id);
  if (st.mode === "title") return startGame();
  if (st.panel) return; // clicks outside a panel do nothing
  const item = inventoryAt(p);
  if (item) {
    if (!st.inventory.includes(item)) { say("Not found yet — it's somewhere in this room."); return; }
    st.selected = st.selected === item ? null : item;
    say(st.selected ? `${ITEMS[item].icon} ${ITEMS[item].name} — ${ITEMS[item].blurb}` : "Put it back in your pocket.");
    sfx.click(); return;
  }
  const hs = [...HOTSPOTS].reverse().find(h => inRect(p, h));
  if (hs) clickHotspot(hs.id);
});
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "escape") { if (st.panel) panelAction("close"); }
  else if (k === "m") toggleMute();
  else if (k === "r" && st.mode === "play") restart();
  else if (k === "h") useHint();
  else if (k === "enter" || k === " ") { if (st.mode === "title") startGame(); }
  else if (st.panel === "keypad" && /^[0-9]$/.test(k)) pressKey(k);
  else if (st.panel === "keypad" && k === "backspace") pressKey("⌫");
});
function toggleMute() {
  ensureAudio();
  const m = setMuted(!isMuted());
  document.getElementById("btn-mute").textContent = m ? "🔇 Muted (M)" : "🔊 Sound (M)";
  say(m ? "Sound off. The rain keeps its own counsel." : "Sound on — rain, stove, cat.");
}
document.getElementById("btn-hint").addEventListener("click", useHint);
document.getElementById("btn-help").addEventListener("click", () => { ensureAudio(); st.panel = st.panel === "help" ? null : "help"; });
document.getElementById("btn-mute").addEventListener("click", toggleMute);
document.getElementById("btn-restart").addEventListener("click", () => { if (st.mode === "play") restart(); else startGame(); });

// ---- main loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = frozenT !== null ? frozenT : now / 1000;
  if (st.mode === "play" && !st.flags.won && st.panel !== "help" && frozenT === null) {
    st.elapsed = (now - st.startedAt) / 1000;
  }
  if (st.flags.won && frozenT === null) st.winT += dt;
  if (frozenT === null) {
    st.nextBolt -= dt;
    if (st.nextBolt <= 0) { st.lightning = 1; st.nextBolt = 5 + Math.random() * 7; if (st.mode === "play") setTimeout(() => sfx.thunder(), 350); }
    st.lightning = Math.max(0, st.lightning - dt * 2.6);
    if (st.message && now / 1000 > st.messageUntil) st.message = "";
  } else if (shot === "room") st.lightning = 0.55;
  drawRoom(ctx, st, t, hoverId, HOTSPOTS);
  panelButtons = [];
  if (st.mode === "title") panelButtons = drawTitle(ctx, st, t);
  else if (st.panel) panelButtons = drawPanel(ctx, st, t);
  else if (st.flags.won) panelButtons = drawWin(ctx, st, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest hooks (also handy for curious keepers in the console).
window.__lentera = {
  get state() { return st; },
  hotspots: HOTSPOTS,
  start: startGame, restart, hint: useHint,
  click: clickHotspot, key: pressKey, dial: turnDial, panel: panelAction,
  select(id) { st.selected = id; },
  solve() {
    startGame();
    clickHotspot("raincoat"); clickHotspot("padlock"); clickHotspot("desk");
    panelAction("close"); clickHotspot("tide"); panelAction("close");
    clickHotspot("trunk"); "0412".split("").forEach(pressKey);
    st.panel = null; clickHotspot("trunk");
    clickHotspot("painting"); panelAction("close"); clickHotspot("painting");
    for (let i = 0; i < 7; i++) turnDial(0, 1);
    for (let i = 0; i < 3; i++) turnDial(1, 1);
    for (let i = 0; i < 9; i++) turnDial(2, 1);
    st.panel = null;
    st.selected = "prism"; clickHotspot("lamp");
    st.selected = "oilCan"; clickHotspot("lamp");
    st.selected = "crank"; clickHotspot("lamp");
    clickHotspot("lamp");
    return st.flags.won;
  },
};
