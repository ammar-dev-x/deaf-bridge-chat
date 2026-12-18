export async function askAssistant({ prompt, lessons = [], endpoint = "" }) {
  const q = (prompt || "").trim();
  if (!q) return "اكتب سؤالك أو اختر حركة من الكورس.";

  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, lessons }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reply) return data.reply;
      }
    } catch (err) {
      console.warn("Fallback to local assistant:", err);
    }
  }

  const found = lessons.find(
    (item) =>
      q.includes(item.gesture) ||
      q.includes(item.meaning) ||
      q.includes(item.id)
  );

  if (found) {
    return `حركة "${found.gesture}" تعني: ${found.meaning}. الطريقة: ${found.howTo} مثال: "${found.example}"`;
  }

  if (q.includes("جملة") || q.includes("ركب")) {
    return "لتركيب جملة أوضح: ابدأ بالضمير أو التنبيه (أنا / انتظر)، ثم الطلب (مساعدة / دكتور)، ثم التأكيد (تمام).";
  }

  return "اختر حركة من الكورس لشرحها، أو اسأل عن كيفية ترتيب جملة من إشارات بسيطة.";
}
