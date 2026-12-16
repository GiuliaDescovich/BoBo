const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const blackLayer = document.getElementById("black-layer");
const glyphContainers = document.querySelectorAll(".glyph"); 
const targetWords = document.querySelectorAll(".target-word"); 
const weightEl = document.getElementById("weightValue");
const letterEl = document.getElementById("letterValue");

const WORDS = [
  "BOBO", "TBA", "ASSI", "FASE", "CRECK", "DARDO",
  "NONE", "NIDI", "PLECCA", "ONE", "WAU", "LORAX", "TOTTI"
];

const WORD_HAND = "Right";   
const CURTAIN_HAND = "Left"; 
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

let detector;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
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

async function detect() {
  const hands = await detector.estimateHands(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let leftThumb = null;
  let rightThumb = null;
  let wordInfo = "-";
  let curtainInfo = "-";

  for (const hand of hands) {
    const points = hand.keypoints;
    const handSize = distance(points[0], points[9]);
    const open = distance(points[4], points[8]) / handSize;

    // 1. mano sinistra 
    if (hand.handedness === WORD_HAND) {
      rightThumb = points[4]; 
      const index = Math.round(map(open, 0.18, 1.15, WORDS.length - 1, 0));
      const currentWord = WORDS[index];

      targetWords.forEach((el) => {
        el.textContent = currentWord;
      });
      wordInfo = currentWord;
    }

    // 2. mano destra 
    if (hand.handedness === CURTAIN_HAND) {
      leftThumb = points[4]; 
      const blackPercent = map(open, 0.18, 1.15, 100, 0);
      const cutFromBottom = 100 - blackPercent;
      blackLayer.style.clipPath = `inset(0 0 ${cutFromBottom}% 0)`;
      curtainInfo = `${Math.round(blackPercent)}%`;
    }

    drawHand(points);
  }

  
  if (leftThumb && rightThumb) {
    ctx.strokeStyle = "rgb(255, 0, 0)";
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(leftThumb.x, leftThumb.y);
    ctx.lineTo(rightThumb.x, rightThumb.y);
    ctx.stroke();

    const thumbsDist = distance(leftThumb, rightThumb) / canvas.width;

    
    const weight = map(thumbsDist, 0.05, 0.65, 900, 100);

    glyphContainers.forEach((container) => {
      container.style.fontVariationSettings = `"ital" 0, "wdth" 0, "wght" ${weight}`;
    });

    weightEl.textContent = `Weight: ${Math.round(weight)} (${thumbsDist.toFixed(2)})`;
  } else {
    weightEl.textContent = `Word: ${wordInfo}`;
  }

  letterEl.textContent = `Word: ${wordInfo} | Black: ${curtainInfo}`;

  requestAnimationFrame(detect);
}

async function start() {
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
      detect();
    });
  } catch (error) {
    weightEl.textContent = "Error: " + error.message;
  }
}

start();