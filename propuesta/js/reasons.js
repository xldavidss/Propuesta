// js/reasons.js — Capítulo 4: tarjetas de razones

const renderReasons = (reasons = []) => {
  const grid = document.getElementById("reasons-grid");
  const nextBtn = document.getElementById("chapter4-next");
  if (!grid) return;

  grid.innerHTML = reasons
    .map(
      (item, i) => `
    <article class="reason-card" data-index="${i}" style="--delay: ${i * 0.1}s">
      <span class="reason-card__emoji">${item.emoji || "💕"}</span>
      <p class="reason-card__text">${item.text}</p>
    </article>
  `
    )
    .join("");

  let revealed = 0;
  const total = reasons.length;

  grid.querySelectorAll(".reason-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (card.classList.contains("is-revealed")) return;
      card.classList.add("is-revealed");
      revealed++;

      if (window.gsap) {
        gsap.fromTo(card, { scale: 0.95 }, { scale: 1.02, duration: 0.35, ease: "back.out(2)" });
      }

      if (revealed >= total && nextBtn) {
        nextBtn.classList.remove("chapter__next--hidden");
        gsap?.fromTo(nextBtn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 });
      }
    });
  });
};

window.renderReasons = renderReasons;
