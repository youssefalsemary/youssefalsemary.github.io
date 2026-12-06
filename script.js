// أول سطر جافاسكريبت في موقعك
document.getElementById("year").textContent = new Date().getFullYear();

const btn = document.getElementById("demo-btn");
const out = document.getElementById("demo-out");
if (btn && out) {
  btn.addEventListener("click", () => {
    out.textContent = "شغال! عدّل الكود في script.js زي ما تحب.";
  });
}
