// js/timeline.js — Línea de tiempo del capítulo 2

const timelineElement = document.getElementById("timeline");

const renderTimeline = (items = []) => {
  if (!timelineElement) return;

  timelineElement.innerHTML = items
    .map(
      (item, i) => `
    <article class="timeline-item" style="animation: fadeInUp 0.6s var(--ease-out-expo) ${i * 0.12}s both">
      <div class="timeline-item__meta">
        <div class="timeline-item__dot" aria-hidden="true"></div>
        <div class="timeline-item__date">${item.date}</div>
      </div>
      <div class="timeline-item__content">
        <h3 class="timeline-item__title">${item.title}</h3>
        <p class="timeline-item__desc">${item.desc}</p>
        ${
          item.image
            ? `<img
                src="${item.image}"
                alt="${item.title}"
                class="timeline-item__img"
                loading="lazy"
                onerror="this.style.display='none'"
              />`
            : ""
        }
      </div>
    </article>
  `
    )
    .join("");
};

window.renderTimeline = renderTimeline;
