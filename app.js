const outputBox = document.getElementById("outputText");
const inputBox = document.getElementById("inputText");
const flipBtn = document.getElementById("flipBtn");
const speakBtn = document.getElementById("speakBtn");
const clearBtn = document.getElementById("clearBtn");
const listenBtn = document.getElementById("listenBtn");
const quickPhrasesBox = document.getElementById("quickPhrases");

let isFlipped = false;

function speakAndShow(text) {
  const clean = text.trim();
  if (!clean) return;
  outputBox.textContent = clean;

  if ("speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "ar-EG";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }
}

flipBtn.addEventListener("click", () => {
  isFlipped = !isFlipped;
  outputBox.classList.toggle("flipped", isFlipped);
});

speakBtn.addEventListener("click", () => speakAndShow(inputBox.value));

clearBtn.addEventListener("click", () => {
  inputBox.value = "";
  outputBox.textContent = "";
});

async function loadQuickPhrases() {
  try {
    const res = await fetch("./data/quick_phrases.json");
    const data = await res.json();
    const all = Object.values(data).flat();
    all.forEach((phrase) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phrase-btn";
      btn.textContent = phrase;
      btn.addEventListener("click", () => {
        inputBox.value = phrase;
        speakAndShow(phrase);
      });
      quickPhrasesBox.appendChild(btn);
    });
  } catch (err) {
    console.error("Failed to load quick phrases:", err);
  }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition && listenBtn) {
  const rec = new SpeechRecognition();
  rec.lang = "ar-EG";
  rec.interimResults = true;

  listenBtn.addEventListener("click", () => rec.start());
  rec.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((r) => r[0].transcript)
      .join("");
    outputBox.textContent = transcript;
  };
} else if (listenBtn) {
  listenBtn.disabled = true;
  listenBtn.title = "المتصفح لا يدعم Speech-to-Text";
}

loadQuickPhrases();
