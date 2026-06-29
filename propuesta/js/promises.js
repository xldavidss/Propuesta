// js/promises.js — Capítulo 6: promesas

let promisesStarted = false;

const startPromises = (promises = []) => {
  if (promisesStarted) return;
  promisesStarted = true;

  const list = document.getElementById("promises-list");
  const nextBtn = document.getElementById("chapter6-next");
  if (!list) return;

  list.innerHTML = promises
    .map(
      (item, i) => `
    <article class="promise-item" style="transition-delay: ${i * 0.15}s">
      <div class="promise-item__icon">${item.icon || "🤍"}</div>
      <div class="promise-item__body">
        <h3 class="promise-item__title">${item.title}</h3>
        <p class="promise-item__text">${item.text}</p>
      </div>
    </article>
  `
    )
    .join("");

  const items = list.querySelectorAll(".promise-item");

  items.forEach((item, i) => {
    setTimeout(() => {
      item.classList.add("is-visible");
      if (window.gsap) {
        gsap.fromTo(item, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" });
      }
    }, 400 + i * 500);
  });

  setTimeout(() => {
    if (nextBtn) {
      nextBtn.classList.remove("chapter__next--hidden");
      gsap?.fromTo(nextBtn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 });
    }
  }, 400 + promises.length * 500 + 400);
};

window.startPromises = startPromises;
