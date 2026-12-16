const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const sheet = document.getElementById("sheet");
const glyph = document.querySelector(".glyph");
const italicEl = document.getElementById("italicValue");

let detector;

// valori smussati
let smoothX = 0;
let smoothY = 0;

function lerp(start, end, amt) {
  return start + (end - start) * amt;
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

  // disegna i punti del viso e il vettore direzione del naso
function drawFace(points, faceCenter) {
  for (const [i, p] of points.entries()) {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Linea dal centro del viso alla punta del naso per visualizzare dove punta
  ctx.strokeStyle = "red";
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(faceCenter.x, faceCenter.y);
  ctx.lineTo(points[1].x, points[1].y);
  ctx.stroke();

  // Punta del naso (1)
  ctx.fillStyle = "blue";
  ctx.beginPath();
  ctx.arc(points[1].x, points[1].y, 30, 0, Math.PI * 2);
  ctx.fill();
}

async function detect() {
  const faces = await detector.estimateFaces(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (faces.length === 0) {
    italicEl.textContent = "Direction: no face";
  }

  for (const face of faces) {
    const points = face.keypoints;

    const nose = points[1];        // Punta del naso
    const leftCheek = points[234]; // Lato viso sinistro
    const rightCheek = points[454];// Lato viso destro
    const forehead = points[10];   // Cima fronte
    const chin = points[152];      // Punta mento

    // centro geometrico del viso e dimensioni per normalizzare la distanza dalla camera
    const centerX = (leftCheek.x + rightCheek.x) * 0.5;
    const centerY = (forehead.y + chin.y) * 0.5;
    const faceWidth = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
    const faceHeight = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

    // direzione normalizzata del naso (-1 .. +1)
    // X invertita per video specchiato
    let dirX = -((nose.x - centerX) / faceWidth) * 3;

    let dirY = (((nose.y - centerY) / faceHeight) - 0.06) * 6;

    dirX = clamp(dirX, -1, 1);
    dirY = clamp(dirY, -1, 1);

    // interpolazione fluida
    smoothX = lerp(smoothX, dirX, 0.18);
    smoothY = lerp(smoothY, dirY, 0.18);

    // spostamento massimo dentro sheet
    const maxMoveX = sheet.clientWidth * 0.42;
    const maxMoveY = sheet.clientHeight * 0.45;

    const posX = smoothX * maxMoveX;
    const posY = smoothY * maxMoveY;

    // 0 al centro -> 1 quando arriva ai bordi
    const edge = Math.max(Math.abs(smoothX), Math.abs(smoothY));
    
    const scale = 1 + edge * 5;

    // spessore font
    const weight = Math.round(100 + edge * 900);
    glyph.style.fontVariationSettings = `"ital" 0, "wdth" 0, "wght" ${weight}`;

    // sfocatura
    const blur = (0.01 + Math.pow(edge, 1) * 7).toFixed(2);
    glyph.style.filter = `blur(${blur}px)`;

    // rotazione
    const rotateDeg = -smoothX * 90;
    

    glyph.style.transform = `translate(${posX}px, ${posY}px) rotate(${rotateDeg}deg) scale(${scale})`;
    italicEl.textContent = `Nose: X ${smoothX.toFixed(2)} / Y ${(-smoothY).toFixed(2)}`;

    drawFace(points, { x: centerX, y: centerY });
  }

  requestAnimationFrame(detect);
}

async function start() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();

    detector = await faceLandmarksDetection.createDetector(
      faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
        maxFaces: 1,
      },
    );

    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (error) {
    italicEl.textContent = "Error: " + error.message;
  }
}

start();