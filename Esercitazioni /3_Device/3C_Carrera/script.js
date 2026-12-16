const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");

const layer1 = document.getElementById("layer-glow");  // Nero esterno
const layer2 = document.getElementById("layer-back");  // Bianco
const layer3 = document.getElementById("layer-mid");   // Nero
const layer4 = document.getElementById("layer-front"); // Bianco interno

const weightEl = document.getElementById("weightValue");
const travelEl = document.getElementById("travelValue");

const WEIGHT_HAND = "Right"; // tua mano sinistra -> Weight
const TRAVEL_HAND = "Left";  // tua mano destra -> Travel

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

const GLYPHS = {
  // MAIUSCOLE (A-Z)
  A: [
    "M 34 235 L 100 26 L 166 235",
    "M 56 168 L 144 168"
  ],
  B: [
    "M 46 26 L 46 235",
    "M 46 26 L 112 26 C 148 26 154 78 154 78 C 154 126 112 126 112 126 L 46 126",
    "M 46 126 L 118 126 C 158 126 162 180 162 180 C 162 235 118 235 118 235 L 46 235"
  ],
  C: [
    "M 162 74 C 150 40 128 24 102 24 C 58 24 38 68 38 130 C 38 192 58 236 102 236 C 128 236 150 220 162 186"
  ],
  D: [
    "M 46 26 L 46 235",
    "M 46 26 L 102 26 C 148 26 164 70 164 130 C 164 190 148 235 102 235 L 46 235"
  ],
  E: [
    "M 154 26 L 48 26 L 48 235 L 156 235",
    "M 48 128 L 140 128"
  ],
  F: [
    "M 154 26 L 48 26 L 48 235",
    "M 48 128 L 140 128"
  ],
  G: [
    "M 160 74 C 148 40 126 24 100 24 C 56 24 36 68 36 130 C 36 192 56 236 100 236 C 138 236 162 206 162 162 L 162 134 L 106 134"
  ],
  H: [
    "M 44 26 L 44 235",
    "M 156 26 L 156 235",
    "M 44 128 L 156 128"
  ],
  I: [
    "M 100 26 L 100 235"
  ],
  J: [
    "M 142 26 L 142 174 C 142 214 122 236 92 236 C 64 236 48 216 48 188"
  ],
  K: [
    "M 46 26 L 46 235",
    "M 156 26 L 46 138",
    "M 84 102 L 160 235"
  ],
  L: [
    "M 48 26 L 48 235 L 156 235"
  ],
  M: [
    "M 34 235 L 34 26 L 100 168 L 166 26 L 166 235"
  ],
  N: [
    "M 42 235 L 42 26 L 158 235 L 158 26"
  ],
  O: [
    "M 100 24 C 54 24 36 68 36 130 C 36 192 54 236 100 236 C 146 236 164 192 164 130 C 164 68 146 24 100 24 Z"
  ],
  P: [
    "M 46 235 L 46 26 L 114 26 C 152 26 158 80 158 80 C 158 134 114 134 114 134 L 46 134"
  ],
  Q: [
    "M 100 24 C 54 24 36 68 36 130 C 36 192 54 236 100 236 C 146 236 164 192 164 130 C 164 68 146 24 100 24 Z",
    "M 122 192 L 168 242"
  ],
  R: [
    "M 46 235 L 46 26 L 114 26 C 150 26 156 78 156 78 C 156 130 114 130 114 130 L 46 130",
    "M 110 130 L 160 235"
  ],
  S: [
    "M 154 68 C 146 38 124 24 98 24 C 66 24 44 44 44 74 C 44 108 72 118 104 128 C 138 138 160 152 160 186 C 160 218 136 236 100 236 C 68 236 46 218 40 188"
  ],
  T: [
    "M 32 26 L 168 26",
    "M 100 26 L 100 235"
  ],
  U: [
    "M 44 26 L 44 166 C 44 212 66 236 100 236 C 134 236 156 212 156 166 L 156 26"
  ],
  V: [
    "M 36 26 L 100 235 L 164 26"
  ],
  W: [
    "M 24 26 L 60 235 L 100 94 L 140 235 L 176 26"
  ],
  X: [
    "M 38 26 L 162 235",
    "M 162 26 L 38 235"
  ],
  Y: [
    "M 36 26 L 100 134 L 164 26",
    "M 100 134 L 100 235"
  ],
  Z: [
    "M 38 26 L 162 26 L 38 235 L 162 235"
  ],

  // MINUSCOLE (a-z)
  a: [
    "M 52 118 C 62 98 80 92 102 92 C 132 92 148 110 148 140 L 148 235",
    "M 148 158 L 92 158 C 60 158 44 174 44 198 C 44 222 64 236 96 236 C 124 236 142 222 148 206"
  ],
  b: [
    "M 48 26 L 48 235",
    "M 48 124 C 60 102 80 92 104 92 C 138 92 158 122 158 164 C 158 206 138 236 104 236 C 80 236 60 224 48 204"
  ],
  c: [
    "M 154 128 C 144 104 126 92 102 92 C 66 92 44 122 44 164 C 44 206 66 236 102 236 C 126 236 144 224 154 200"
  ],
  d: [
    "M 152 26 L 152 235",
    "M 152 124 C 140 102 120 92 96 92 C 62 92 42 122 42 164 C 42 206 62 236 96 236 C 120 236 140 224 152 204"
  ],
  e: [
    "M 46 162 L 154 162 C 154 118 134 92 100 92 C 64 92 44 122 44 164 C 44 206 66 236 104 236 C 130 236 146 222 154 204"
  ],
  f: [
    "M 136 32 C 124 24 110 24 100 32 C 90 40 88 54 88 74 L 88 235",
    "M 56 96 L 132 96"
  ],
  g: [
    "M 152 94 L 152 214 C 152 244 130 256 98 256 C 72 256 54 246 48 230",
    "M 152 124 C 140 102 120 92 96 92 C 62 92 42 120 42 160 C 42 200 62 228 96 228 C 120 228 140 216 152 196"
  ],
  h: [
    "M 48 26 L 48 235",
    "M 48 134 C 58 106 80 92 106 92 C 136 92 152 112 152 146 L 152 235"
  ],
  i: [
    "M 100 94 L 100 235",
    "M 100 46 L 100 54"
  ],
  j: [
    "M 114 94 L 114 218 C 114 244 98 256 76 256 C 64 256 56 252 50 246",
    "M 114 46 L 114 54"
  ],
  k: [
    "M 50 26 L 50 235",
    "M 148 94 L 50 174",
    "M 84 146 L 154 235"
  ],
  l: [
    "M 100 26 L 100 235"
  ],
  m: [
    "M 26 94 L 26 235",
    "M 26 130 C 34 104 50 92 70 92 C 92 92 100 108 100 136 L 100 235",
    "M 100 130 C 108 104 124 92 144 92 C 166 92 174 108 174 136 L 174 235"
  ],
  n: [
    "M 48 94 L 48 235",
    "M 48 134 C 58 106 80 92 106 92 C 136 92 152 112 152 146 L 152 235"
  ],
  o: [
    "M 100 92 C 62 92 42 122 42 164 C 42 206 62 236 100 236 C 138 236 158 206 158 164 C 158 122 138 92 100 92 Z"
  ],
  p: [
    "M 48 94 L 48 256",
    "M 48 124 C 60 102 80 92 104 92 C 138 92 158 122 158 164 C 158 206 138 236 104 236 C 80 236 60 224 48 204"
  ],
  q: [
    "M 152 94 L 152 256",
    "M 152 124 C 140 102 120 92 96 92 C 62 92 42 122 42 164 C 42 206 62 236 96 236 C 120 236 140 224 152 204"
  ],
  r: [
    "M 64 94 L 64 235",
    "M 64 138 C 74 108 96 92 126 92 C 134 92 140 94 146 96"
  ],
  s: [
    "M 146 122 C 138 102 120 92 98 92 C 70 92 50 108 50 130 C 50 154 74 160 102 166 C 130 172 150 182 150 206 C 150 226 130 236 100 236 C 74 236 54 224 46 206"
  ],
  t: [
    "M 96 42 L 96 204 C 96 226 108 236 130 236 C 138 236 144 234 150 232",
    "M 58 94 L 142 94"
  ],
  u: [
    "M 48 94 L 48 184 C 48 218 68 236 96 236 C 122 236 142 222 152 196",
    "M 152 94 L 152 235"
  ],
  v: [
    "M 44 94 L 100 235 L 156 94"
  ],
  w: [
    "M 28 94 L 62 235 L 100 134 L 138 235 L 172 94"
  ],
  x: [
    "M 46 94 L 154 235",
    "M 154 94 L 46 235"
  ],
  y: [
    "M 44 94 L 100 228",
    "M 156 94 L 84 256"
  ],
  z: [
    "M 46 94 L 154 94 L 46 235 L 154 235"
  ],

  // NUMERI (0-9)
  "0": [
    "M 100 24 C 58 24 40 68 40 130 C 40 192 58 236 100 236 C 142 236 160 192 160 130 C 160 68 142 24 100 24 Z"
  ],
  "1": [
    "M 56 64 L 106 26 L 106 235"
  ],
  "2": [
    "M 46 76 C 48 42 70 24 102 24 C 134 24 156 44 156 76 C 156 112 124 138 44 235 L 160 235"
  ],
  "3": [
    "M 46 60 C 56 36 76 24 102 24 C 134 24 154 44 154 74 C 154 104 132 122 98 124 C 136 126 160 146 160 180 C 160 214 136 236 100 236 C 72 236 50 222 42 198"
  ],
  "4": [
    "M 134 235 L 134 26 L 38 172 L 164 172"
  ],
  "5": [
    "M 150 26 L 54 26 L 48 118 C 64 106 82 100 104 100 C 138 100 160 124 160 166 C 160 210 136 236 98 236 C 68 236 48 220 42 194"
  ],
  "6": [
    "M 148 64 C 138 38 120 24 98 24 C 58 24 40 70 40 136 C 40 202 62 236 102 236 C 138 236 160 210 160 172 C 160 134 138 110 102 110 C 72 110 50 128 42 154"
  ],
  "7": [
    "M 42 26 L 160 26 L 78 235"
  ],
  "8": [
    "M 100 122 C 68 122 48 102 48 72 C 48 42 70 24 100 24 C 130 24 152 42 152 72 C 152 102 132 122 100 122 C 64 122 42 146 42 180 C 42 214 66 236 100 236 C 134 236 158 214 158 180 C 158 146 136 122 100 122 Z"
  ],
  "9": [
    "M 52 196 C 62 222 80 236 102 236 C 142 236 160 190 160 124 C 160 58 138 24 98 24 C 62 24 40 50 40 88 C 40 126 62 150 98 150 C 128 150 150 132 158 106"
  ],

  // PUNTEGGIATURA E SIMBOLI
  "!": [
    "M 100 26 L 100 174",
    "M 100 224 L 100 234"
  ],
  "?": [
    "M 48 74 C 50 42 72 24 102 24 C 134 24 156 44 156 76 C 156 112 100 124 100 172",
    "M 100 224 L 100 234"
  ],
  ".": [
    "M 100 224 L 100 234"
  ],
  ",": [
    "M 104 218 L 92 252"
  ],
  ":": [
    "M 100 104 L 100 114",
    "M 100 224 L 100 234"
  ],
  ";": [
    "M 100 104 L 100 114",
    "M 104 218 L 92 252"
  ],
  "-": [
    "M 54 146 L 146 146"
  ],
  "+": [
    "M 100 76 L 100 196",
    "M 42 136 L 158 136"
  ],
  "=": [
    "M 44 114 L 156 114",
    "M 44 162 L 156 162"
  ],
  "/": [
    "M 146 26 L 54 235"
  ],
  "(": [
    "M 124 22 C 84 62 72 96 72 134 C 72 172 84 206 124 246"
  ],
  ")": [
    "M 76 22 C 116 62 128 96 128 134 C 128 172 116 206 76 246"
  ],
  "*": [
    "M 100 66 L 100 166",
    "M 56 92 L 144 140",
    "M 144 92 L 56 140"
  ],
  "#": [
    "M 78 36 L 62 226",
    "M 138 36 L 122 226",
    "M 36 102 L 168 102",
    "M 32 162 L 164 162"
  ],
  "@": [
    "M 134 142 C 134 114 118 98 96 98 C 72 98 58 118 58 144 C 58 170 74 186 98 186 C 118 186 132 172 134 150 L 134 174 C 134 190 144 198 158 198 C 174 198 182 178 182 138 C 182 74 146 34 98 34 C 48 34 18 76 18 136 C 18 198 52 236 104 236 C 132 236 154 226 170 210"
  ],
  "&": [
    "M 164 235 L 68 118 C 54 100 48 84 48 68 C 48 42 68 24 96 24 C 122 24 140 40 140 66 C 140 94 114 112 74 134 C 48 148 36 166 36 190 C 36 218 58 236 92 236 C 124 236 146 216 166 172"
  ]
};

let detector;
let strokeItems = [];

let targetWeight = 0.45;
let smoothWeight = 0.45;

let targetTravel = 0.35;
let smoothTravel = 0.35;

let isTravelHandPresent = false;
let autoTravel = 0;
let lastNow = null;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

function lerp(start, end, amt) {
  return start + (end - start) * amt;
}

function createPath(d) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  return path;
}

function setGlyph(char) {
  const strokes = GLYPHS[char] || GLYPHS.A;

  layer1.innerHTML = "";
  layer2.innerHTML = "";
  layer3.innerHTML = "";
  layer4.innerHTML = "";
  strokeItems = [];

  strokes.forEach((d, index) => {
    const p1 = createPath(d);
    const p2 = createPath(d);
    const p3 = createPath(d);
    const p4 = createPath(d);

    layer1.appendChild(p1);
    layer2.appendChild(p2);
    layer3.appendChild(p3);
    layer4.appendChild(p4);

    const len = p4.getTotalLength();
    strokeItems.push({ p1, p2, p3, p4, len, index });
  });
}

function drawHand(points) {
  ctx.strokeStyle = "white";
  ctx.lineWidth = 20;
  for (const bone of BONES) {
    const start = points[bone[0]];
    const end = points[bone[1]];
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    ctx.fillStyle = "blue";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(-1, 1);
    ctx.fillStyle = "black";
    ctx.font = "10px Helvetica";
    ctx.fillText(i, 5, -5);
    ctx.restore();
  }

  ctx.strokeStyle = "blue";
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(points[4].x, points[4].y);
  ctx.lineTo(points[8].x, points[8].y);
  ctx.stroke();
}

function updateTypography(now) {
  const dt = lastNow === null ? 0 : (now - lastNow) * 0.004;
  lastNow = now;

  smoothWeight = lerp(smoothWeight, targetWeight, 0.12);
  smoothTravel = lerp(smoothTravel, targetTravel, 0.12);

  const t = now * 0.004;
  const rhythmWave = Math.sin(t * 2.2);
  const secondaryWave = Math.cos(t * 1);

  // Spessori scalati per creare 4 bande nette concentriche (Nero -> Bianco -> Nero -> Bianco)
  const baseW = map(smoothWeight, 0, 1, 5, 90);
  const w1 = Math.max(8, baseW);                          // 1. Nero esterno
  const w2 = Math.max(6, baseW * 0.6 + secondaryWave);   // 2. Bianco
  const w3 = Math.max(4, baseW * 0.4);                     // 3. Nero
  const w4 = Math.max(2, baseW * 0.1 + secondaryWave);    // 4. Bianco interno

  // Avanza automaticamente SOLO quando la mano destra non è presente
  if (!isTravelHandPresent) {
    autoTravel += dt * 0.1;
  }
  const travelDrive = smoothTravel * 9 + autoTravel;

  for (const item of strokeItems) {
    const { p1, p2, p3, p4, len, index } = item;
    const phase = index * 0.28;

    const dash1 = len * map(Math.sin(t * 0.1 + phase), -1, 1, 0.94, 0.95);
    const dash2 = len * map(Math.cos(t * 0.1 + phase), -1, 1, 0.89, 0.90);
    const dash3 = len * map(Math.sin(t * 0.1 + phase + 1), -1, 1, 0.80, 0.80);
    const dash4 = len * map(Math.cos(t * 0.1 + phase + 2), -1, 1, 0.69, 0.70);

    // Colori pieni alternati: Nero / Bianco / Nero / Bianco
    p1.style.stroke = "#000000";
    p1.style.strokeWidth = w1;

    p2.style.stroke = "#ffffff";
    p2.style.strokeWidth = w2;

    p3.style.stroke = "#000000";
    p3.style.strokeWidth = w3;

    p4.style.stroke = "#ffffff";
    p4.style.strokeWidth = w4;

    // Scorrimento fluido (Travel)
    p1.style.strokeDasharray = `${dash1} ${len}`;
    p1.style.strokeDashoffset = `${-(travelDrive * 0.6 + phase) * len}`;

    p2.style.strokeDasharray = `${dash2} ${len}`;
    p2.style.strokeDashoffset = `${-(travelDrive * 0.85 + phase) * len}`;

    p3.style.strokeDasharray = `${dash3} ${len}`;
    p3.style.strokeDashoffset = `${-(travelDrive * 1.1 + phase) * len}`;

    p4.style.strokeDasharray = `${dash4} ${len}`;
    p4.style.strokeDashoffset = `${-(travelDrive * 1.35 + phase) * len}`;
  }
}

async function detect(now = performance.now()) {
  const hands = await detector.estimateHands(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  isTravelHandPresent = false;

  for (const hand of hands) {
    const points = hand.keypoints;
    const handSize = distance(points[0], points[9]);
    const open = distance(points[4], points[8]) / handSize;

    if (hand.handedness === WEIGHT_HAND) {
      targetWeight = map(open, 0.15, 1.2, 0, 1);
      const displayWeight = Math.round(map(targetWeight, 0, 1, 100, 900));
      weightEl.textContent = "Weight: " + displayWeight + " (" + open.toFixed(2) + ")";
    }

    if (hand.handedness === TRAVEL_HAND) {
      isTravelHandPresent = true;
      targetTravel = map(open, 0.15, 1.2, 0, 1);
      const displayTravel = Math.round(targetTravel * 100);
      travelEl.textContent = "Travel: " + displayTravel + "% (" + open.toFixed(2) + ")";
    }

    drawHand(points);
  }

  if (!isTravelHandPresent) {
    travelEl.textContent = "Travel: auto";
  }

  updateTypography(now);
  requestAnimationFrame(detect);
}

// Supporta maiuscole, minuscole, numeri e simboli della tastiera
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (GLYPHS[e.key]) {
    setGlyph(e.key);
  }
});

async function start() {
  setGlyph("0");

  try {
    await tf.setBackend("webgl");
    await tf.ready();

    detector = await handPoseDetection.createDetector(
      handPoseDetection.SupportedModels.MediaPipeHands,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
        modelType: "full",
        maxHands: 2,
      },
    );

    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      requestAnimationFrame(detect);
    });
  } catch (error) {
    weightEl.textContent = "Error: " + error.message;
  }
}

start();