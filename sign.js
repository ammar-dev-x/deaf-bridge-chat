import {
  HandLandmarker,
  FilesetResolver,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startCamBtn");
const detectedEl = document.getElementById("detectedSign");
const sentenceBox = document.getElementById("sentenceBox");
const addWordBtn = document.getElementById("addWordBtn");
const clearBtn = document.getElementById("clearSentenceBtn");
const speakBtn = document.getElementById("speakSignBtn");

let handLandmarker = null;
let running = false;
let currentLabel = "";
let lastVideoTime = -1;

// فحص بسيط للأصابع المفرودة (السبابة، الوسطى، البنصر، الخنصر) + الإبهام تقريبي
function classifyHand(landmarks) {
  const tips = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];

  let extended = 0;
  for (let i = 0; i < tips.length; i++) {
    if (landmarks[tips[i]].y < landmarks[pips[i]].y) {
      extended++;
    }
  }

  const thumbExtended =
    Math.abs(landmarks[4].x - landmarks[17].x) >
    Math.abs(landmarks[3].x - landmarks[17].x) + 0.04;

  if (extended === 0 && !thumbExtended) return "قبضة / انتظر";
  if (extended === 1 && !thumbExtended) return "واحد / أنا";
  if (extended === 2) return "اتنين / تمام";
  if (extended >= 4 && thumbExtended) return "توقف / مرحباً";
  if (thumbExtended && extended <= 1) return "موافق";
  return `إشارة (${extended + (thumbExtended ? 1 : 0)} أصابع)`;
}

function drawLandmarks(landmarks) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#38bdf8";
  for (const pt of landmarks) {
    const x = pt.x * canvas.width;
    const y = pt.y * canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

async function initModel() {
  if (handLandmarker) return;
  detectedEl.textContent = "جاري تحميل نموذج تتبع اليد...";
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numHands: 1,
  });
}

function loop() {
  if (!running) return;

  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const results = handLandmarker.detectForVideo(video, performance.now());
    if (results.landmarks && results.landmarks.length > 0) {
      const lm = results.landmarks[0];
      drawLandmarks(lm);
      currentLabel = classifyHand(lm);
      detectedEl.textContent = currentLabel;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      currentLabel = "";
      detectedEl.textContent = "ارفع يدك أمام الكاميرا";
    }
  }

  requestAnimationFrame(loop);
}

startBtn.addEventListener("click", async () => {
  try {
    await initModel();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false,
    });
    video.srcObject = stream;
    running = true;
    startBtn.disabled = true;
    loop();
  } catch (err) {
    console.error(err);
    detectedEl.textContent = "تعذر فتح الكاميرا أو تحميل النموذج";
  }
});

addWordBtn.addEventListener("click", () => {
  if (!currentLabel) return;
  sentenceBox.value = `${sentenceBox.value} ${currentLabel}`.trim();
});

clearBtn.addEventListener("click", () => {
  sentenceBox.value = "";
});

speakBtn.addEventListener("click", () => {
  const txt = sentenceBox.value.trim();
  if (!txt || !("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(txt);
  utter.lang = "ar-EG";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
});
