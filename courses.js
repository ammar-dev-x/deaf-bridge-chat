import { askAssistant } from "./ai-assistant.js";

const lessonsBox = document.getElementById("lessonsBox");
const aiInput = document.getElementById("aiInput");
const aiAskBtn = document.getElementById("aiAskBtn");
const aiSpeakBtn = document.getElementById("aiSpeakBtn");
const aiOutput = document.getElementById("aiOutput");

let lessons = [];

function speak(text) {
  if (!text || !("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ar-EG";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function render() {
  lessonsBox.innerHTML = lessons
    .map(
      (l) => `
      <article style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:14px;display:grid;gap:6px;">
        <div style="display:flex;justify-content:space-between;">
          <strong>${l.gesture}</strong>
          <span style="color:#38bdf8;">${l.level}</span>
        </div>
        <div><strong>المعنى:</strong> ${l.meaning}</div>
        <div><strong>الطريقة:</strong> ${l.howTo}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="phrase-btn" data-speak="${l.example}">انطق المثال</button>
          <button type="button" data-ask="${l.gesture}">اشرح بالـ AI</button>
        </div>
      </article>`
    )
    .join("");

  lessonsBox.querySelectorAll("[data-speak]").forEach((btn) => {
    btn.addEventListener("click", () => speak(btn.dataset.speak));
  });

  lessonsBox.querySelectorAll("[data-ask]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      aiInput.value = `اشرح ${btn.dataset.ask}`;
      aiOutput.textContent = await askAssistant({ prompt: aiInput.value, lessons });
    });
  });
}

async function init() {
  const res = await fetch("./data/sign_course.json");
  const data = await res.json();
  lessons = data.lessons || [];
  render();
}

aiAskBtn.addEventListener("click", async () => {
  aiOutput.textContent = await askAssistant({ prompt: aiInput.value, lessons });
});

aiSpeakBtn.addEventListener("click", () => speak(aiOutput.textContent));

init();
