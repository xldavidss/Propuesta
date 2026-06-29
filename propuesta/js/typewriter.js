// js/typewriter.js — Efecto máquina de escribir + corazones flotantes

const typewriterText = document.getElementById("typewriter-text");
const heartsContainer = document.getElementById("hearts-container");

const HEART_ICONS = ["❤️", "💖", "✨", "💕", "🌸"];

const createFloatingHeart = () => {
  if (!heartsContainer) return;

  const heart = document.createElement("div");
  heart.className = "heart";
  heart.textContent = HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)];
  heart.style.left = `${Math.random() * 100}vw`;
  heart.style.animationDuration = `${Math.random() * 5 + 7}s`;
  heart.style.fontSize = `${Math.random() * 1.2 + 1.4}rem`;

  heartsContainer.appendChild(heart);
  setTimeout(() => heart.remove(), 14000);
};

const spawnHeartsBurst = (count = 12) => {
  for (let i = 0; i < count; i++) {
    setTimeout(createFloatingHeart, i * 120);
  }
};

const escapeHtml = (str) =>
  str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const animateTypewriter = (text, callback) => {
  if (!typewriterText) return;

  let index = 0;
  let html = "";

  const interval = setInterval(() => {
    if (index >= text.length) {
      clearInterval(interval);
      spawnHeartsBurst(6);
      if (callback) callback();
      return;
    }

    const char = text[index];
    html += char === "\n" ? "<br>" : escapeHtml(char);
    typewriterText.innerHTML = html;

    index++;

    if (Math.random() > 0.82) createFloatingHeart();
  }, 42);
};

window.animateTypewriter = animateTypewriter;
window.createFloatingHeart = createFloatingHeart;
window.spawnHeartsBurst = spawnHeartsBurst;
