// Puzzle chain, items, clues and escalating hints for Lentera Terakhir.
// Chain: raincoat -> brass key -> desk drawer (logbook + torn chart)
//        tide chart HIGH TIDE 04:12 -> keypad 0412 -> trunk (crank + oil)
//        painting beam + book spines 7·3·9 -> dial safe (prism)
//        prism + oil + crank -> great lamp -> dawn, locks release.

export const KEYPAD_CODE = "0412";   // printed on the tide chart: HIGH TIDE 04:12
export const DIAL_CODE = [7, 3, 9];  // painting beam past 7, red book 3, gold book 9

export const ITEMS = {
  brassKey: { name: "Brass Key", icon: "🗝️", blurb: "Still warm from the raincoat pocket." },
  tornChart: { name: "Torn Chart", icon: "🗺️", blurb: "A corner of the reef chart, pencilled: “04:12 — mind the tide.”" },
  crank: { name: "Crank", icon: "⚙️", blurb: "Heavy iron, smelling of machine oil." },
  oilCan: { name: "Oil Can", icon: "🛢️", blurb: "Full. The keeper never let it run dry." },
  prism: { name: "Lamp Prism", icon: "🔷", blurb: "Cut glass that splits lamplight into a beam." },
};

export const HINTS = [
  "The keeper's yellow raincoat still drips by the door. Check its pocket.",
  "A brass key wants a small lock. The desk drawer has one.",
  "Read what the drawer kept, then look at the tide chart by the window — the keypad loves a time.",
  "The trunk under the window has a keypad. High tide is printed in plain sight.",
  "Behind the painting is a dial safe. Its numbers hide in the painting's beam and the book spines: 7 · 3 · 9.",
  "The great lamp by the window needs three things: prism, oil, and a crank to turn it.",
  "Fit everything into the lamp, then crank it. Dawn does the rest.",
];

export function hintFor(state) {
  if (!state.flags.gotKey) return 0;
  if (!state.flags.drawerOpen) return 1;
  if (!state.flags.trunkOpen) return state.flags.readTide ? 3 : 2;
  if (!state.flags.safeOpen) return 4;
  if (!(state.flags.prismIn && state.flags.oilIn && state.flags.crankIn)) return 5;
  return 6;
}

export const WRONG_ITEM = [
  "That doesn't belong there — but the storm approves of trying.",
  "No. The keeper would shake his head, kindly.",
  "It rattles, nothing more. Try another pairing.",
  "Not that. The cat pretends not to notice.",
];

export const LOGBOOK_TEXT = [
  "12 December — Storm rising. Lamp trimmed, oil full.",
  "Married Ana this day, years ago. Photo on the desk",
  "still smiles. If the lamp dies, remember:",
  "“The tide keeps the trunk's secret,",
  "the painting keeps the safe's.”",
  "— E. Hartono, keeper",
];
export const TIDE_TEXT = [
  "TIDE CHART — KARANG BIRU REEF",
  "LOW TIDE ........ 22:04",
  "HIGH TIDE ....... 04:12",
  "Next high tide .. 16:38",
  "“Ships wait for the high water.”",
];
export const PHOTO_TEXT = [
  "A wedding photo, edges curled by sea air.",
  "On the back, in pencil:",
  "“E. & A. — 12 · 12 — always keep the light.”",
];
