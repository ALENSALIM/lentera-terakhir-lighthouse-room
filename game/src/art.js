// Hand-drawn-style canvas art: the whole lamp-room in one frame.
// Warm lamplight against cold blue storm light; no images, no libraries.
import { ITEMS } from "./puzzles.js";

export const W = 1280, H = 720;
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function stoneWall(c, rnd) {
  const g = c.createLinearGradient(0, 0, 0, 620);
  g.addColorStop(0, "#4a4238"); g.addColorStop(0.55, "#5d5244"); g.addColorStop(1, "#3c342a");
  c.fillStyle = g; c.fillRect(0, 0, W, 624);
  c.strokeStyle = "rgba(20,16,10,.45)"; c.lineWidth = 3;
  for (let row = 0; row < 9; row++) {
    const y = 24 + row * 68; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + (row % 2 ? 5 : -4)); c.stroke();
    for (let x = (row % 2) * 90; x < W; x += 180) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 68); c.stroke(); }
  }
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(${rnd() > .5 ? "255,230,190" : "0,0,0"},${0.03 + rnd() * 0.06})`;
    c.fillRect(rnd() * W, rnd() * 610, 3 + rnd() * 22, 2 + rnd() * 5);
  }
  // wooden floor
  const fg = c.createLinearGradient(0, 600, 0, 660);
  fg.addColorStop(0, "#6b4a2c"); fg.addColorStop(1, "#4a3018");
  c.fillStyle = fg; c.fillRect(0, 600, W, 44);
  c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 2;
  for (let x = -80; x < W; x += 92) { c.beginPath(); c.moveTo(x, 644); c.lineTo(x + 130, 600); c.stroke(); }
  c.beginPath(); c.moveTo(0, 621); c.lineTo(W, 621); c.stroke();
}

function windowSea(c, st, t, rnd) {
  const x = 448, y = 64, w = 196, h = 330;
  c.save();
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 90); c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  c.lineTo(x + w, y + h); c.closePath(); c.clip();
  const dawn = st.flags.won ? Math.min(1, st.winT) : 0;
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, dawn > 0 ? "#7d86b8" : "#101c38");
  sky.addColorStop(0.62, dawn > 0 ? "#e8a06a" : "#1d3358");
  sky.addColorStop(1, dawn > 0 ? "#f7c873" : "#274a6e");
  c.fillStyle = sky; c.fillRect(x, y - 50, w, h + 60);
  if (st.lightning > 0.25 && !st.flags.won) { c.fillStyle = `rgba(220,232,255,${st.lightning * 0.55})`; c.fillRect(x, y - 50, w, h + 60); }
  // sea + reef + ship
  c.fillStyle = dawn > 0 ? "#3d6a8a" : "#12283f"; c.fillRect(x, y + 238, w, 100);
  c.strokeStyle = "rgba(190,220,255,.55)"; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = y + 246 + i * 13 + Math.sin(px / 22 + t * 1.7 + i * 1.9) * 3.4;
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    } c.stroke();
  }
  c.fillStyle = "#0b1420";
  c.beginPath(); c.moveTo(x + 118, y + 252); c.lineTo(x + 168, y + 252); c.lineTo(x + 158, y + 264); c.lineTo(x + 126, y + 264); c.closePath(); c.fill();
  c.fillRect(x + 140, y + 226, 4, 28); c.fillRect(x + 152, y + 232, 3, 22);
  c.fillStyle = st.flags.won ? "#ffe9a8" : "#ffca7a";
  c.beginPath(); c.arc(x + 142, y + 224, 3.2, 0, 7); c.fill();
  c.fillStyle = "#060b14";
  c.beginPath(); c.moveTo(x, y + 322); c.lineTo(x + 62, y + 286); c.lineTo(x + 108, y + 322); c.closePath(); c.fill();
  // rain streaks
  c.strokeStyle = "rgba(200,222,255,.5)"; c.lineWidth = 1.4;
  const rrnd = seeded(77);
  for (let i = 0; i < 70; i++) {
    const rx = x + ((rrnd() * w + t * 130) % w), ry = y + ((rrnd() * h + t * 340) % h);
    c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 15); c.stroke();
  }
  c.restore();
  // frame + mullions
  c.strokeStyle = "#2e2114"; c.lineWidth = 13;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 90);
  c.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90); c.lineTo(x + w, y + h); c.stroke();
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(x + w / 2, y + 8); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.moveTo(x, y + 196); c.lineTo(x + w, y + 196); c.stroke();
  c.fillStyle = "#3a2a18"; c.fillRect(x - 14, y + h, w + 28, 14);
  // lightning clue: 04:12 scratched in condensation, revealed by flashes
  if (st.lightning > 0.35 || st.flags.readTide) {
    c.save(); c.globalAlpha = st.flags.readTide ? 0.5 : st.lightning;
    c.fillStyle = "#eaf3ff"; c.font = "700 27px Georgia"; c.textAlign = "center";
    c.fillText("04:12", x + w / 2 + 42, y + 150); c.restore();
  }
}

function bookshelf(c, rnd) {
  c.fillStyle = "#3d2a16"; rr(c, 36, 84, 196, 292, 8); c.fill();
  c.fillStyle = "#543a1f"; rr(c, 48, 96, 172, 268, 5); c.fill();
  const cols = ["#8a3324", "#27536b", "#3f6b35", "#b07a2a", "#5d3a6e", "#7a2e3f", "#2e6b63", "#a34a24"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 112 + shelf * 86;
    let bx = 58;
    for (let i = 0; i < 9 && bx < 196; i++) {
      const bw = 13 + rnd() * 11, bh = 52 + rnd() * 16;
      c.save(); c.translate(bx + bw / 2, sy + 62); c.rotate(i === 7 ? 0.16 : (rnd() - .5) * 0.03);
      c.fillStyle = cols[(i + shelf * 3) % cols.length]; rr(c, -bw / 2, -bh, bw, bh, 2); c.fill();
      c.fillStyle = "rgba(255,225,160,.75)"; c.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 3); c.fillRect(-bw / 2 + 2, -12, bw - 4, 3);
      c.restore(); bx += bw + 3;
    }
    c.fillStyle = "#2e1f10"; c.fillRect(50, sy + 62, 168, 9);
  }
  // clue spines on the middle shelf: red 3, gold 9
  c.font = "700 17px Georgia"; c.textAlign = "center";
  c.fillStyle = "#8a3324"; rr(c, 150, 198, 24, 62, 3); c.fill();
  c.fillStyle = "#b07a2a"; rr(c, 178, 198, 24, 62, 3); c.fill();
  c.fillStyle = "#ffe9bd"; c.fillText("3", 162, 234); c.fillText("9", 190, 234);
  // ship in a bottle
  c.fillStyle = "rgba(170,215,235,.35)"; rr(c, 66, 322, 96, 38, 18); c.fill();
  c.strokeStyle = "rgba(220,240,255,.7)"; c.lineWidth = 2; rr(c, 66, 322, 96, 38, 18); c.stroke();
  c.fillStyle = "#5d3a1c"; c.beginPath(); c.moveTo(88, 348); c.lineTo(140, 348); c.lineTo(130, 356); c.lineTo(96, 356); c.closePath(); c.fill();
  c.strokeStyle = "#5d3a1c"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(112, 328); c.lineTo(112, 348); c.stroke();
  c.fillStyle = "#f2e6cc"; c.beginPath(); c.moveTo(114, 330); c.lineTo(114, 345); c.lineTo(130, 345); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(110, 332); c.lineTo(110, 345); c.lineTo(96, 345); c.closePath(); c.fill();
  c.fillStyle = "#8a5a1c"; rr(c, 156, 330, 16, 22, 3); c.fill();
}

function desk(c, st, t) {
  c.fillStyle = "#4a3018"; rr(c, 52, 452, 330, 22, 5); c.fill();
  c.fillStyle = "#5d3f22"; c.fillRect(66, 474, 26, 126); c.fillRect(342, 474, 26, 126);
  c.fillStyle = "#543a1f"; rr(c, 104, 478, 150, 74, 5); c.fill();
  c.strokeStyle = "#2e1f10"; c.lineWidth = 3; rr(c, 112, 486, 134, 58, 4); c.stroke();
  c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(179, 515, 9, 0, 7); c.fill();
  c.fillStyle = "#241708"; c.beginPath(); c.arc(179, 512, 3, 0, 7); c.fill(); c.fillRect(177.5, 512, 3, 8);
  if (st.flags.drawerOpen) { c.fillStyle = "#1c1208"; rr(c, 112, 486, 134, 58, 4); c.fill();
    c.fillStyle = "#e8d9b0"; rr(c, 126, 498, 70, 36, 3); c.fill(); c.fillStyle = "#8a3324"; c.font = "700 13px Georgia"; c.textAlign = "center"; c.fillText("LOG", 161, 521); }
  // oil lamp with flickering flame
  const fl = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
  const glow = c.createRadialGradient(318, 398, 6, 318, 398, 190);
  glow.addColorStop(0, "rgba(255,190,90,.5)"); glow.addColorStop(1, "rgba(255,160,60,0)");
  c.fillStyle = glow; c.fillRect(110, 200, 420, 330);
  c.fillStyle = "#8a6a2a"; c.beginPath(); c.ellipse(318, 448, 30, 9, 0, 0, 7); c.fill();
  c.fillRect(312, 420, 12, 26);
  c.fillStyle = "rgba(255,220,160,.35)"; rr(c, 304, 376, 28, 48, 12); c.fill();
  c.fillStyle = "#ffb84d"; c.beginPath(); c.ellipse(318, 402, 7 * fl, 15 * fl, 0, 0, 7); c.fill();
  c.fillStyle = "#fff3cf"; c.beginPath(); c.ellipse(318, 406, 3.4, 8 * fl, 0, 0, 7); c.fill();
  // open logbook + teapot + charts + photo
  c.fillStyle = "#efe3c2"; rr(c, 150, 414, 118, 40, 4); c.fill();
  c.strokeStyle = "#b8a678"; c.lineWidth = 2; c.beginPath(); c.moveTo(209, 416); c.lineTo(209, 452); c.stroke();
  c.strokeStyle = "rgba(90,70,40,.65)"; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(160, 424 + i * 8); c.lineTo(200, 424 + i * 8); c.stroke();
    c.beginPath(); c.moveTo(218, 424 + i * 8); c.lineTo(258, 424 + i * 8); c.stroke(); }
  c.fillStyle = "#37505e"; c.beginPath(); c.ellipse(104, 438, 24, 17, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(126, 432); c.lineTo(144, 424); c.lineTo(128, 442); c.closePath(); c.fill();
  c.fillStyle = "#d9c491"; rr(c, 258, 432, 62, 22, 3); c.fill();
  c.strokeStyle = "#7a6438"; c.beginPath(); c.moveTo(264, 448); c.quadraticCurveTo(290, 434, 314, 446); c.stroke();
  c.fillStyle = "#6e4f24"; rr(c, 84, 384, 52, 64, 4); c.fill();
  c.fillStyle = "#cfe0ea"; rr(c, 90, 390, 40, 42, 3); c.fill();
  c.fillStyle = "#37505e"; c.beginPath(); c.arc(104, 408, 8, 0, 7); c.arc(118, 408, 8, 0, 7); c.fill();
  c.fillStyle = "#f2e6cc"; c.font = "700 11px Georgia"; c.textAlign = "center"; c.fillText("12·12", 110, 444);
}

function clockPaintingTide(c, st) {
  // stopped clock 11:47
  c.fillStyle = "#3a2a16"; c.beginPath(); c.arc(712, 132, 52, 0, 7); c.fill();
  c.fillStyle = "#f0e4c4"; c.beginPath(); c.arc(712, 132, 44, 0, 7); c.fill();
  c.fillStyle = "#332613"; c.font = "700 15px Georgia"; c.textAlign = "center";
  c.fillText("12", 712, 104); c.fillText("6", 712, 170); c.fillText("3", 744, 137); c.fillText("9", 680, 137);
  c.strokeStyle = "#241708"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(712, 132); c.lineTo(696, 106); c.stroke();       // hour near 12
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(712, 132); c.lineTo(684, 118); c.stroke(); // minute 47
  c.fillStyle = "#8a3324"; c.beginPath(); c.arc(712, 132, 5, 0, 7); c.fill();
  // painting: lighthouse, beam points at the number 7
  const px = 786, py = 78;
  c.fillStyle = "#6e4f24"; rr(c, px - 8, py - 8, 196, 156, 6); c.fill();
  const pg = c.createLinearGradient(0, py, 0, py + 140);
  pg.addColorStop(0, "#16294d"); pg.addColorStop(1, "#2e5a74");
  c.fillStyle = pg; rr(c, px, py, 180, 140, 3); c.fill();
  c.fillStyle = "rgba(255,232,160,.8)";
  c.beginPath(); c.moveTo(px + 52, py + 42); c.lineTo(px + 172, py + 8); c.lineTo(px + 172, py + 62); c.closePath(); c.fill();
  c.fillStyle = "#e8e2d2"; c.beginPath(); c.moveTo(px + 38, py + 132); c.lineTo(px + 46, py + 44); c.lineTo(px + 62, py + 44); c.lineTo(px + 70, py + 132); c.closePath(); c.fill();
  c.fillStyle = "#a83a2a"; c.fillRect(px + 43, py + 72, 22, 16); c.fillRect(px + 40, py + 104, 28, 16);
  c.fillStyle = "#ffd977"; c.beginPath(); c.arc(px + 54, py + 40, 8, 0, 7); c.fill();
  c.fillStyle = "#ffe9bd"; c.font = "700 24px Georgia"; c.fillText("7", px + 158, py + 44);
  c.fillStyle = "rgba(240,230,200,.9)"; c.font = "italic 13px Georgia"; c.fillText("“the beam remembers”", px + 90, py + 132);
  if (st.flags.paintingMoved) {
    c.fillStyle = "#221a12"; rr(c, px + 26, py + 22, 128, 104, 8); c.fill();
    c.strokeStyle = "#8a6a3b"; c.lineWidth = 4; rr(c, px + 26, py + 22, 128, 104, 8); c.stroke();
    c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(px + 90, py + 74, 30, 0, 7); c.fill();
    c.fillStyle = "#6e5218"; c.beginPath(); c.arc(px + 90, py + 74, 22, 0, 7); c.fill();
    c.fillStyle = "#ffe9bd"; c.font = "700 15px Georgia"; c.fillText("DIAL SAFE", px + 90, py + 79);
  }
  // tide chart pinned by the window
  c.save(); c.translate(706, 318); c.rotate(-0.03);
  c.fillStyle = "#e9dcba"; rr(c, -62, -72, 124, 144, 4); c.fill();
  c.strokeStyle = "#a68d55"; c.lineWidth = 2; rr(c, -62, -72, 124, 144, 4); c.stroke();
  c.fillStyle = "#8a3324"; c.beginPath(); c.arc(0, -62, 6, 0, 7); c.fill();
  c.fillStyle = "#332613"; c.font = "700 15px Georgia"; c.textAlign = "center";
  c.fillText("TIDE CHART", 0, -38);
  c.font = "13px Georgia"; c.fillText("LOW  22:04", 0, -12);
  c.fillStyle = "#8a3324"; c.font = "700 21px Georgia"; c.fillText("HIGH 04:12", 0, 18);
  c.fillStyle = "#332613"; c.font = "13px Georgia"; c.fillText("next 16:38", 0, 44);
  c.strokeStyle = "#37505e"; c.lineWidth = 2.4; c.beginPath();
  for (let x = -48; x <= 48; x += 6) { const y = 60 + Math.sin(x / 13) * 7; x === -48 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  c.restore();
}

function trunkStoveCoat(c, st, t) {
  // trunk with keypad
  c.fillStyle = "#4f3620"; rr(c, 648, 492, 196, 104, 12); c.fill();
  c.fillStyle = "#654628"; rr(c, 648, 492, 196, 38, 12); c.fill();
  c.strokeStyle = "#2a1a0c"; c.lineWidth = 4; rr(c, 648, 492, 196, 104, 12); c.stroke();
  c.fillStyle = "#8a6a3b"; c.fillRect(680, 492, 14, 104); c.fillRect(798, 492, 14, 104);
  if (st.flags.trunkOpen) {
    c.fillStyle = "#160e06"; rr(c, 664, 508, 164, 40, 8); c.fill();
    c.font = "30px serif"; c.textAlign = "center";
    if (!st.flags.gotCrank) c.fillText("⚙️", 716, 540);
    if (!st.flags.gotOil) c.fillText("🛢️", 776, 540);
  }
  // keypad plate on the trunk front
  c.fillStyle = "#1d2733"; rr(c, 714, 540, 64, 50, 7); c.fill();
  c.strokeStyle = st.flags.trunkOpen ? "#57d98a" : "#c9a24d"; c.lineWidth = 2.4; rr(c, 714, 540, 64, 50, 7); c.stroke();
  c.fillStyle = st.flags.trunkOpen ? "#57d98a" : "#ffd977"; c.font = "700 15px monospace"; c.textAlign = "center";
  c.fillText(st.flags.trunkOpen ? "OPEN" : (st.keypadEntry.padEnd(4, "·")), 746, 560);
  c.font = "11px monospace"; c.fillText("1 2 3 · 4 5 6", 746, 578);
  // stove + sleeping cat
  c.fillStyle = "#23262b"; rr(c, 884, 478, 92, 118, 12); c.fill();
  c.fillRect(916, 396, 28, 86);
  const fire = 0.75 + Math.sin(t * 9) * 0.2;
  c.fillStyle = `rgba(255,${120 + Math.floor(60 * fire)},40,.95)`; rr(c, 902, 512, 56, 52, 10); c.fill();
  c.fillStyle = "#ffd977"; c.beginPath(); c.ellipse(930, 546, 15, 20 * fire, 0, 0, 7); c.fill();
  c.fillStyle = "#0f1114"; c.fillRect(896, 596, 68, 10);
  // cat curled on the rug by the stove
  const breathe = Math.sin(t * 1.8) * 1.6;
  c.fillStyle = "#c97e3d"; c.beginPath(); c.ellipse(856, 606, 42, 17 + breathe * 0.4, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(824, 598, 15, 0, 7); c.fill();
  c.beginPath(); c.moveTo(814, 588); c.lineTo(818, 576); c.lineTo(824, 587); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(828, 587); c.lineTo(834, 577); c.lineTo(836, 589); c.closePath(); c.fill();
  c.strokeStyle = "#a8642c"; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.arc(880, 600, 20, 0.4, 2.4); c.stroke();
  c.strokeStyle = "#5d3a1c"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(818, 598); c.lineTo(826, 598); c.stroke();
  c.fillStyle = "rgba(255,240,210,.85)"; c.font = "italic 15px Georgia"; c.textAlign = "left";
  c.fillText("z", 806, 578 + Math.sin(t * 1.8) * 3); c.fillText("z", 796, 562 + Math.sin(t * 1.8 + 1) * 3);
  // coat stand + yellow raincoat
  c.strokeStyle = "#3a2a16"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(1012, 596); c.lineTo(1012, 330); c.stroke();
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(1012, 596); c.lineTo(978, 616); c.moveTo(1012, 596); c.lineTo(1046, 616); c.stroke();
  c.beginPath(); c.moveTo(1012, 356); c.lineTo(976, 338); c.moveTo(1012, 356); c.lineTo(1048, 338); c.stroke();
  c.fillStyle = "#e8b921";
  c.beginPath(); c.moveTo(1012, 348); c.quadraticCurveTo(962, 372, 966, 470);
  c.lineTo(976, 566); c.lineTo(1048, 566); c.lineTo(1058, 470);
  c.quadraticCurveTo(1062, 372, 1012, 348); c.closePath(); c.fill();
  c.fillStyle = "#d9a916";
  c.beginPath(); c.moveTo(972, 392); c.quadraticCurveTo(940, 470, 950, 548); c.lineTo(982, 548); c.quadraticCurveTo(976, 466, 988, 404); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(1052, 392); c.quadraticCurveTo(1080, 470, 1070, 548); c.lineTo(1040, 548); c.quadraticCurveTo(1046, 466, 1036, 404); c.closePath(); c.fill();
  c.fillStyle = "#f5cf3d"; c.beginPath(); c.ellipse(1012, 362, 34, 22, 0, Math.PI, 0); c.fill();
  c.strokeStyle = "#a87e0e"; c.lineWidth = 3; c.beginPath(); c.ellipse(1012, 362, 34, 22, 0, Math.PI, 0); c.stroke();
  c.fillStyle = "#8a5a1c"; c.fillRect(970, 462, 84, 13);
  c.fillStyle = "#c99a14"; c.fillRect(1006, 360, 12, 206);
  c.fillStyle = "#5d4712";
  for (const by of [392, 424, 500, 532]) { c.beginPath(); c.arc(1012, by, 4.4, 0, 7); c.fill(); }
  c.fillStyle = "#f5cf3d"; rr(c, 982, 486, 34, 40, 5); c.fill(); rr(c, 1008, 486, 34, 40, 5); c.fill();
  c.strokeStyle = "#a87e0e"; c.lineWidth = 2.4; rr(c, 982, 486, 34, 40, 5); c.stroke(); rr(c, 1008, 486, 34, 40, 5); c.stroke();
  if (!st.flags.gotKey) { c.font = "19px serif"; c.textAlign = "center"; c.fillText("🗝️", 999, 512); }
  c.fillStyle = "#d94f30"; rr(c, 986, 322, 52, 16, 8); c.fill(); // keeper's cap
}

function doorAndLocks(c, st, t) {
  const x = 1076, y = 74, w = 168, h = 522;
  c.fillStyle = "#2c2f36"; rr(c, x - 10, y - 10, w + 20, h + 16, 14); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#4b5058"); g.addColorStop(0.5, "#3a3f47"); g.addColorStop(1, "#2e323a");
  c.fillStyle = g; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + (w / 4) * i, y + 8); c.lineTo(x + (w / 4) * i, y + h - 8); c.stroke(); }
  c.fillStyle = "#c9ccd4";
  for (let ry = y + 22; ry < y + h - 10; ry += 52)
    for (const rx of [x + 16, x + w - 16]) { c.beginPath(); c.arc(rx, ry, 4.4, 0, 7); c.fill(); }
  c.fillStyle = "#e8e2d2"; c.font = "700 15px Georgia"; c.textAlign = "center";
  c.fillText("KEEPER'S DOOR", x + w / 2, y + 36);
  const lockRow = (ly, label, open, draw) => {
    c.fillStyle = "rgba(10,12,16,.72)"; rr(c, x + 18, ly - 34, w - 36, 84, 10); c.fill();
    c.strokeStyle = open ? "#57d98a" : "#8a6a3b"; c.lineWidth = 2.4; rr(c, x + 18, ly - 34, w - 36, 84, 10); c.stroke();
    draw(x + w / 2, ly);
    c.fillStyle = open ? "#8df0b2" : "#ffe9bd"; c.font = "700 14px Georgia";
    c.font = "700 12.5px Georgia"; c.fillText(open ? label + " OPEN ✓" : label, x + w / 2, ly + 42);
  };
  // 1 brass padlock (desk drawer secret / keeper's key)
  lockRow(196, "1 · PADLOCK", st.flags.padlockOpen, (cx, cy) => {
    c.strokeStyle = "#c9a24d"; c.lineWidth = 7;
    c.beginPath(); c.arc(cx, cy - 8, 17, Math.PI, st.flags.padlockOpen ? Math.PI * 1.75 : 0); c.stroke();
    c.fillStyle = "#d9b45c"; rr(c, cx - 24, cy - 8, 48, 38, 7); c.fill();
    c.fillStyle = "#5d4712"; c.beginPath(); c.arc(cx, cy + 8, 6, 0, 7); c.fill(); c.fillRect(cx - 2.4, cy + 8, 4.8, 11);
  });
  // 2 keypad lock
  lockRow(330, "2 · KEYPAD", st.flags.trunkOpen, (cx, cy) => {
    c.fillStyle = "#1d2733"; rr(c, cx - 30, cy - 28, 60, 56, 8); c.fill();
    c.fillStyle = st.flags.trunkOpen ? "#57d98a" : "#ffd977"; c.font = "700 17px monospace";
    c.fillText(st.flags.trunkOpen ? "0412" : (st.keypadEntry.padEnd(4, "·")), cx, cy - 6);
    c.font = "12px monospace"; c.fillStyle = "#cfe0ea";
    c.fillText("1 2 3", cx, cy + 12); c.fillText("4 5 6", cx, cy + 26);
  });
  // 3 dial lock
  lockRow(464, "3 · DIAL", st.flags.safeOpen, (cx, cy) => {
    c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(cx, cy, 29, 0, 7); c.fill();
    c.fillStyle = "#6e5218"; c.beginPath(); c.arc(cx, cy, 21, 0, 7); c.fill();
    c.fillStyle = "#ffe9bd"; c.font = "700 12px Georgia";
    for (let n = 0; n < 10; n += 2) {
      const a = n / 10 * Math.PI * 2 - Math.PI / 2;
      c.fillText(String(n), cx + Math.cos(a) * 25, cy + Math.sin(a) * 25 + 4);
    }
    const a = (st.dial[0] / 10) * Math.PI * 2 - Math.PI / 2 + (st.flags.safeOpen ? 0.6 : 0);
    c.strokeStyle = "#ffe9bd"; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17); c.stroke();
  });
  c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(x + 30, 548, 11, 0, 7); c.fill();
  if (st.flags.won) {
    c.fillStyle = "rgba(255,214,130,.28)"; rr(c, x, y, w, h, 10); c.fill();
    c.fillStyle = "#fff3cf"; c.font = "700 19px Georgia"; c.fillText("DAWN — OPEN", x + w / 2, 548);
  }
}

function greatLamp(c, st, t) {
  const cx = 546, cy = 478;
  // pedestal + mechanism
  c.fillStyle = "#33383f"; c.beginPath();
  c.moveTo(cx - 58, 604); c.lineTo(cx - 34, 516); c.lineTo(cx + 34, 516); c.lineTo(cx + 58, 604); c.closePath(); c.fill();
  c.fillStyle = "#454c56"; rr(c, cx - 66, 500, 132, 22, 8); c.fill();
  // glass chamber
  const lit = st.flags.won || st.flags.lampLit;
  const glow = c.createRadialGradient(cx, cy - 34, 8, cx, cy - 34, lit ? 340 : 120);
  glow.addColorStop(0, lit ? "rgba(255,224,150,.85)" : "rgba(255,190,90,.22)");
  glow.addColorStop(1, "rgba(255,180,70,0)");
  c.fillStyle = glow; c.fillRect(cx - 360, cy - 380, 720, 640);
  if (lit) { // sweeping beam
    const a = Math.sin(t * 0.55) * 0.5 - 0.25;
    c.save(); c.translate(cx, cy - 34); c.rotate(a);
    const bg = c.createLinearGradient(0, 0, -430, 0);
    bg.addColorStop(0, "rgba(255,238,180,.75)"); bg.addColorStop(1, "rgba(255,238,180,0)");
    c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.lineTo(-440, -86); c.lineTo(-440, 86); c.closePath(); c.fill();
    c.rotate(-a * 2 + 0.5);
    const bg2 = c.createLinearGradient(0, 0, 430, 0);
    bg2.addColorStop(0, "rgba(255,238,180,.55)"); bg2.addColorStop(1, "rgba(255,238,180,0)");
    c.fillStyle = bg2; c.beginPath(); c.moveTo(0, 0); c.lineTo(440, -80); c.lineTo(440, 80); c.closePath(); c.fill();
    c.restore();
  }
  c.fillStyle = lit ? "#ffe9a8" : "rgba(190,215,235,.28)";
  c.beginPath(); c.moveTo(cx - 44, cy + 24); c.lineTo(cx - 34, cy - 78);
  c.quadraticCurveTo(cx, cy - 104, cx + 34, cy - 78); c.lineTo(cx + 44, cy + 24); c.closePath(); c.fill();
  c.strokeStyle = "#8a6a2a"; c.lineWidth = 6; c.stroke();
  // prism inside / empty socket
  if (st.flags.prismIn) {
    c.fillStyle = lit ? "#fff7d6" : "#7fd4e8";
    c.beginPath(); c.moveTo(cx, cy - 66); c.lineTo(cx + 24, cy + 12); c.lineTo(cx - 24, cy + 12); c.closePath(); c.fill();
    c.strokeStyle = "#2e7d96"; c.lineWidth = 2.4; c.stroke();
  } else {
    c.strokeStyle = "rgba(255,233,189,.8)"; c.setLineDash([6, 6]); c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(cx, cy - 66); c.lineTo(cx + 24, cy + 12); c.lineTo(cx - 24, cy + 12); c.closePath(); c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#ffe9bd"; c.font = "italic 13px Georgia"; c.textAlign = "center";
    c.fillText("prism missing", cx, cy - 6);
  }
  if (lit) { c.fillStyle = "#fffbe8"; c.beginPath(); c.arc(cx, cy - 34, 17 + Math.sin(t * 7) * 2, 0, 7); c.fill(); }
  c.fillStyle = "#2c2114"; rr(c, cx - 40, cy - 118, 80, 20, 8); c.fill(); // cap
  // oil gauge + crank socket
  c.fillStyle = "#1d2733"; rr(c, cx - 86, 528, 46, 58, 7); c.fill();
  c.fillStyle = st.flags.oilIn ? "#ffb84d" : "#3a4654"; rr(c, cx - 79, 528 + (st.flags.oilIn ? 14 : 44), 32, st.flags.oilIn ? 65 : 35, 5); c.fill();
  c.fillStyle = "#ffe9bd"; c.font = "700 11px Georgia"; c.textAlign = "center"; c.fillText("OIL", cx - 63, 602);
  if (st.flags.crankIn) {
    const a = st.flags.won ? t * 2.2 : 0.7;
    c.strokeStyle = "#c9ccd4"; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath(); c.moveTo(cx + 74, 556); c.lineTo(cx + 74 + Math.cos(a) * 34, 556 + Math.sin(a) * 34); c.stroke();
    c.fillStyle = "#8a3324"; c.beginPath(); c.arc(cx + 74 + Math.cos(a) * 38, 556 + Math.sin(a) * 38, 10, 0, 7); c.fill();
  } else {
    c.strokeStyle = "#c9ccd4"; c.lineWidth = 4; c.beginPath(); c.arc(cx + 74, 556, 13, 0, 7); c.stroke();
    c.fillStyle = "#ffe9bd"; c.font = "italic 12px Georgia"; c.fillText("crank?", cx + 74, 592);
  }
  c.fillStyle = "#ffe9bd"; c.font = "700 15px Georgia";
  c.fillText("THE GREAT LAMP", cx, 632);
}

export function drawRoom(c, st, t, hoverId, hotspots) {
  const rnd = seeded(st.seed * 7919 + 13);
  stoneWall(c, rnd);
  // rug
  c.fillStyle = "#6e2f35"; c.beginPath(); c.ellipse(560, 618, 330, 30, 0, 0, 7); c.fill();
  c.strokeStyle = "#c9a24d"; c.lineWidth = 3; c.beginPath(); c.ellipse(560, 618, 296, 23, 0, 0, 7); c.stroke();
  c.strokeStyle = "rgba(255,233,189,.5)"; c.beginPath(); c.ellipse(560, 618, 210, 15, 0, 0, 7); c.stroke();
  windowSea(c, st, t, rnd);
  bookshelf(c, rnd);
  clockPaintingTide(c, st);
  desk(c, st, t);
  trunkStoveCoat(c, st, t);
  doorAndLocks(c, st, t);
  greatLamp(c, st, t);
  // dust motes in lamplight
  const dr = seeded(4242);
  c.fillStyle = "rgba(255,230,180,.5)";
  for (let i = 0; i < 46; i++) {
    const dx = 120 + dr() * 900, dy = 120 + dr() * 460 + Math.sin(t * 0.6 + i) * 7;
    c.beginPath(); c.arc(dx, dy, 1.4 + dr() * 1.6, 0, 7); c.fill();
  }
  // hover highlight + label
  const hs = hotspots.find(h => h.id === hoverId);
  if (hs && st.mode === "play" && !st.panel) {
    c.strokeStyle = "rgba(255,217,119,.95)"; c.lineWidth = 3; c.setLineDash([9, 6]);
    rr(c, hs.x, hs.y, hs.w, hs.h, 12); c.stroke(); c.setLineDash([]);
    c.font = "700 16px Georgia";
    const label = hs.label(st), tw = c.measureText(label).width + 26;
    const lx = Math.max(8, Math.min(W - tw - 8, hs.x + hs.w / 2 - tw / 2));
    const ly = Math.max(52, hs.y - 40);
    c.fillStyle = "rgba(24,17,8,.92)"; rr(c, lx, ly, tw, 30, 15); c.fill();
    c.strokeStyle = "#c9a24d"; c.lineWidth = 1.6; rr(c, lx, ly, tw, 30, 15); c.stroke();
    c.fillStyle = "#ffe9bd"; c.textAlign = "center"; c.fillText(label, lx + tw / 2, ly + 20);
  }
  drawHud(c, st);
  drawInventory(c, st);
}

function fmtTime(s) { const m = Math.floor(s / 60), ss = Math.floor(s % 60); return `${m}:${String(ss).padStart(2, "0")}`; }
function drawHud(c, st) {
  c.fillStyle = "rgba(16,12,7,.88)"; rr(c, 14, 12, 560, 42, 21); c.fill();
  c.strokeStyle = "#8a6a3b"; c.lineWidth = 1.6; rr(c, 14, 12, 560, 42, 21); c.stroke();
  c.fillStyle = "#ffe9bd"; c.font = "700 19px Georgia"; c.textAlign = "left";
  c.fillText("🗼 Lentera Terakhir", 30, 39);
  c.font = "15px Georgia"; c.fillStyle = "#e8d9b0";
  const locks = [st.flags.padlockOpen, st.flags.trunkOpen, st.flags.safeOpen].filter(Boolean).length;
  c.fillText(`⏱ ${fmtTime(st.elapsed)}   ·   moves ${st.moves}   ·   hints ${st.hintsUsed}   ·   locks ${locks}/3`, 252, 39);
  // message ribbon
  if (st.message) {
    c.font = "italic 17px Georgia";
    const tw = Math.min(1060, c.measureText(st.message).width + 44);
    c.fillStyle = "rgba(24,17,8,.93)"; rr(c, (W - tw) / 2 + 150, 58, tw, 36, 18); c.fill();
    c.strokeStyle = "#c9a24d"; rr(c, (W - tw) / 2 + 150, 58, tw, 36, 18); c.stroke();
    c.fillStyle = "#fff3cf"; c.textAlign = "center"; c.fillText(st.message, W / 2 + 150, 82);
  }
}

function drawInventory(c, st) {
  c.fillStyle = "#171008"; c.fillRect(0, 644, W, 76);
  c.fillStyle = "#2e2114"; c.fillRect(0, 644, W, 4);
  c.fillStyle = "#cdbfa3"; c.font = "700 14px Georgia"; c.textAlign = "left";
  c.fillText("INVENTORY", 22, 676);
  c.font = "italic 12.5px Georgia"; c.fillStyle = "#9c8c6c";
  c.fillText(st.selected ? `selected: ${ITEMS[st.selected].name} — click where to use it` : "click an item to select it", 22, 696);
  const ids = Object.keys(ITEMS);
  ids.forEach((id, i) => {
    const x = 268 + i * 150, y = 652, owned = st.inventory.includes(id);
    const used = (id === "prism" && st.flags.prismIn) || (id === "oilCan" && st.flags.oilIn) || (id === "crank" && st.flags.crankIn);
    c.fillStyle = st.selected === id ? "#5d472c" : "#241a0e";
    rr(c, x, y, 138, 60, 11); c.fill();
    c.strokeStyle = st.selected === id ? "#ffd977" : owned ? "#8a6a3b" : "#3a2e1c";
    c.lineWidth = st.selected === id ? 3 : 1.8; rr(c, x, y, 138, 60, 11); c.stroke();
    c.globalAlpha = owned ? 1 : 0.28;
    c.font = "27px serif"; c.textAlign = "center"; c.fillText(ITEMS[id].icon, x + 30, y + 40);
    c.fillStyle = "#ffe9bd"; c.font = "700 13.5px Georgia"; c.textAlign = "left";
    c.fillText(ITEMS[id].name, x + 54, y + 27);
    c.font = "italic 11.5px Georgia"; c.fillStyle = used ? "#8df0b2" : "#cdbfa3";
    c.fillText(used ? "fitted ✓" : owned ? "in your pocket" : "not found yet", x + 54, y + 46);
    c.globalAlpha = 1;
  });
  c.fillStyle = "#cdbfa3"; c.font = "13px Georgia"; c.textAlign = "right";
  c.fillText("💡 Hint    ? Help", 1262, 676);
  c.font = "italic 12px Georgia"; c.fillStyle = "#9c8c6c"; c.fillText("M mute · R restart", 1262, 696);
}
export { fmtTime };
