const sheet = document.getElementById("sheet");
const info = document.getElementById("weightValue");

const WORD = "COMPRESSING"; 
const PADDING = 5;          
const GAP = 2;              


const canvas = document.createElement("canvas");
canvas.style.width = "100%";
canvas.style.height = "100%";
canvas.style.display = "block";
sheet.innerHTML = "";
sheet.appendChild(canvas);
const ctx = canvas.getContext("2d");

let currentCount = 0;
let smoothVolume = 0;

function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

function drawLetters(count) {
  const dpr = window.devicePixelRatio || 1;
  const w = sheet.clientWidth - PADDING * 2;
  const h = sheet.clientHeight - PADDING * 2;

  if (w <= 0 || h <= 0) return;

  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const totalGap = GAP * (count - 1);
  const slotHeight = (h - totalGap) / count;

 
  const fontSize = 200;
  ctx.font = `500 ${fontSize}px "Unica Var", "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.fillStyle = "#000000";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  for (let i = 0; i < count; i++) {
    const char = WORD[i];
    const m = ctx.measureText(char);

    const inkLeft = -m.actualBoundingBoxLeft;
    const inkTop = -m.actualBoundingBoxAscent;
    const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;

    const slotY = i * (slotHeight + GAP);
    const scaleX = w / inkW;
    const scaleY = slotHeight / inkH;

    ctx.save();
    ctx.translate(0, slotY);
    ctx.scale(scaleX, scaleY);
    ctx.fillText(char, -inkLeft, -inkTop);
    ctx.restore();
  }

  ctx.restore();
}

window.addEventListener("resize", () => {
  drawLetters(currentCount || 1);
});

document.fonts.ready.then(() => {
  currentCount = 1;
  drawLetters(1);
});

async function start() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    function loop() {
      analyser.getByteTimeDomainData(data);

      let sum = 0;
      for (const v of data) sum += Math.abs(v - 128) / 128;
      const rawVolume = sum / data.length;

      smoothVolume += (rawVolume - smoothVolume) * 0.2;
      
      const count = Math.round(map(smoothVolume, 0.005, 0.08, 1, WORD.length));

      if (count !== currentCount) {
        currentCount = count;
        drawLetters(count);
      }

      info.textContent = `Volume: ${smoothVolume.toFixed(3)} | Letters: ${count}/${WORD.length}`;

      requestAnimationFrame(loop);
    }
    loop();
  } catch (error) {
    info.textContent = "Error: " + error.message;
  }
}

start();