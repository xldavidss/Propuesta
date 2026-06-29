// js/proposal.js — Capítulo 7: propuesta final + celebración

let finaleStarted = false;

const NO_MESSAGES = [
  "Esa opción no existe 💕",
  "¿Segura? Piénsalo bien…",
  "El universo dice que no 😄",
  "No te dejo elegir eso",
  "Solo hay una respuesta correcta",
];

const createOrbitHearts = (container, count = 8) => {
  if (!container) return;
  container.innerHTML = "";
  const icons = ["❤️", "💕", "✨", "💖"];

  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "orbit-heart";
    heart.textContent = icons[i % icons.length];
    heart.style.setProperty("--orbit-angle", `${(360 / count) * i}deg`);
    heart.style.setProperty("--orbit-dur", `${10 + i * 1.5}s`);
    container.appendChild(heart);
  }
};

const showNoToast = (message, x, y) => {
  const toast = document.createElement("div");
  toast.className = "no-toast";
  toast.textContent = message;
  toast.style.left = `${x}px`;
  toast.style.top = `${y - 50}px`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-show"));
  setTimeout(() => toast.remove(), 2200);
};

const shakeScreen = () => {
  const screen = document.getElementById("chapter-7");
  if (!screen) return;
  screen.classList.add("is-shaking");
  setTimeout(() => screen.classList.remove("is-shaking"), 400);
};

const disintegrateNoButton = (btnNo, btnYes, finaleEl) => {
  if (!btnNo) return;

  btnNo.classList.add("is-vanishing");
  const rect = btnNo.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 24; i++) {
    const p = document.createElement("div");
    p.className = "no-particle";
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    document.body.appendChild(p);

    const angle = (Math.PI * 2 * i) / 24;
    const dist = 60 + Math.random() * 80;

    if (window.gsap) {
      gsap.to(p, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        opacity: 0,
        scale: 0,
        duration: 0.8 + Math.random() * 0.4,
        ease: "power2.out",
        onComplete: () => p.remove(),
      });
    } else {
      p.remove();
    }
  }

  if (window.gsap) {
    gsap.to(btnNo, {
      scale: 0,
      opacity: 0,
      rotation: 180,
      duration: 0.6,
      ease: "back.in(2)",
      onComplete: () => {
        btnNo.style.display = "none";
        btnYes?.classList.add("is-magnified");
        finaleEl?.classList.add("is-no-gone");

        gsap.fromTo(btnYes, { scale: 1 }, { scale: 1.15, duration: 0.8, ease: "elastic.out(1, 0.5)" });
      },
    });
  } else {
    btnNo.style.display = "none";
    btnYes?.classList.add("is-magnified");
    finaleEl?.classList.add("is-no-gone");
  }
};

const initFinale = (proposalData) => {
  const preludeEl = document.getElementById("finale-prelude");
  const letterEl = document.getElementById("finale-letter");
  const questionEl = document.getElementById("finale-question");
  const hintEl = document.getElementById("finale-hint");
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const finaleEl = document.querySelector(".finale");
  const orbitRing = document.getElementById("orbit-ring");

  if (!proposalData) return;

  if (preludeEl) preludeEl.textContent = proposalData.prelude || "Llegó el momento";
  if (letterEl) letterEl.textContent = proposalData.letter || "";
  if (hintEl) hintEl.textContent = proposalData.noGoneHint || "Parece que solo queda una opción… 💕";
  if (questionEl) {
    questionEl.innerHTML = `${proposalData.title || "¿Quieres ser mi novia?"} <span class="heart-icon">❤️</span>`;
  }
  if (btnYes) btnYes.textContent = proposalData.yes || "Sí ❤️";
  if (btnNo) btnNo.textContent = proposalData.no || "No";

  createOrbitHearts(orbitRing);

  if (btnYes) {
    btnYes.addEventListener("click", () => showCelebration());
  }

  if (btnNo) {
    let attempts = 0;
    const messages = proposalData.noMessages || NO_MESSAGES;

    const dodgeNo = (e) => {
      e.preventDefault();
      e.stopPropagation();
      attempts++;

      const container = document.getElementById("finale-buttons");
      if (!container) return;

      const btnW = btnNo.offsetWidth || 80;
      const btnH = btnNo.offsetHeight || 40;
      const maxX = Math.max(container.offsetWidth - btnW - 16, 40);
      const maxY = Math.max(container.offsetHeight - btnH - 16, 80);

      btnNo.style.position = "absolute";
      btnNo.style.left = `${8 + Math.random() * maxX}px`;
      btnNo.style.top = `${8 + Math.random() * maxY}px`;

      const btnRect = btnNo.getBoundingClientRect();
      const msg = messages[Math.min(attempts - 1, messages.length - 1)];
      showNoToast(msg, btnRect.left + btnRect.width / 2, btnRect.top);

      shakeScreen();

      if (window.gsap) {
        gsap.fromTo(btnNo, { scale: 1, rotation: 0 }, {
          scale: 0.9,
          rotation: (Math.random() - 0.5) * 20,
          duration: 0.12,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        });
      }

      if (attempts >= 4) {
        btnNo.removeEventListener("mouseenter", dodgeNo);
        btnNo.removeEventListener("touchstart", dodgeNo);
        btnNo.removeEventListener("click", dodgeNo);
        setTimeout(() => disintegrateNoButton(btnNo, btnYes, finaleEl), 350);
      }
    };

    btnNo.addEventListener("mouseenter", dodgeNo);
    btnNo.addEventListener("touchstart", dodgeNo, { passive: false });
    btnNo.addEventListener("click", dodgeNo);
  }
};

const animateFinaleEntrance = () => {
  if (finaleStarted) return;
  finaleStarted = true;

  const els = [
    document.querySelector(".finale__prelude"),
    document.getElementById("finale-letter"),
    document.getElementById("finale-question"),
    document.getElementById("finale-arena"),
    document.querySelector(".finale__hint"),
  ].filter(Boolean);

  if (window.gsap) {
    gsap.fromTo(els, { opacity: 0, y: 30 }, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.35,
      ease: "power2.out",
      onComplete: () => {
        document.getElementById("finale-arena")?.classList.add("is-ready");
      },
    });
  } else {
    els.forEach((el) => { el.style.opacity = "1"; });
  }
};

const createConfetti = () => {
  const container = document.getElementById("confetti-container");
  if (!container) return;

  const colors = ["#c9a96e", "#e07a8f", "#f4aab8", "#e4c99a", "#ffffff", "#ff6b8a"];

  for (let i = 0; i < 100; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--fall-dur", `${2 + Math.random() * 3}s`);
    piece.style.setProperty("--fall-delay", `${Math.random() * 1.5}s`);
    piece.style.setProperty("--rz", `${Math.random() * 360}deg`);
    piece.style.setProperty("--rz2", `${Math.random() * 720}deg`);
    piece.style.width = `${5 + Math.random() * 10}px`;
    piece.style.height = `${5 + Math.random() * 10}px`;
    container.appendChild(piece);
  }
};

const showCelebration = () => {
  const flash = document.createElement("div");
  flash.className = "yes-flash";
  document.body.appendChild(flash);

  if (window.gsap) {
    gsap.fromTo(flash, { opacity: 0 }, {
      opacity: 1,
      duration: 0.3,
      onComplete: () => {
        gsap.to(flash, {
          opacity: 0,
          duration: 0.8,
          delay: 0.2,
          onComplete: () => flash.remove(),
        });
      },
    });
  } else {
    setTimeout(() => flash.remove(), 600);
  }

  createConfetti();

  setTimeout(() => {
    if (window.showScreen) window.showScreen("celebration");
    if (window.spawnHeartsBurst) window.spawnHeartsBurst(20);
  }, 400);
};

window.initFinale = initFinale;
window.animateFinaleEntrance = animateFinaleEntrance;
window.showCelebration = showCelebration;
