// js/poetry.js — Capítulo 5: metáforas secuenciales

let poetryStarted = false;

const startPoetry = (lines = []) => {
  if (poetryStarted) return;
  poetryStarted = true;

  const stage = document.getElementById("poetry-stage");
  const nextBtn = document.getElementById("chapter5-next");
  if (!stage || !lines.length) return;

  stage.innerHTML = `
    <div class="poetry-glow" aria-hidden="true"></div>
    ${lines
      .map(
        (line) => `
      <p class="poetry-line">${line.replace(/\*(.*?)\*/g, "<em>$1</em>")}</p>
    `
      )
      .join("")}
  `;

  const lineEls = stage.querySelectorAll(".poetry-line");
  let current = 0;

  const showNext = () => {
    if (current >= lineEls.length) {
      if (nextBtn) {
        nextBtn.classList.remove("chapter__next--hidden");
        gsap?.fromTo(nextBtn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 });
      }
      return;
    }

    const el = lineEls[current];
    el.classList.add("is-visible");

    if (window.gsap) {
      gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" });
    }

    current++;
    setTimeout(showNext, 1800);
  };

  setTimeout(showNext, 600);
};

window.startPoetry = startPoetry;
