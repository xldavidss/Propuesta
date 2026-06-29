// ==================== app.js — Orquestador principal ====================

const SCREENS = [
  "loader", "chapter-1", "chapter-2", "chapter-3",
  "chapter-4", "chapter-5", "chapter-6", "chapter-6-5", "chapter-7", "celebration",
];

const CHAPTER_SCREENS = [
  "chapter-1", "chapter-2", "chapter-3",
  "chapter-4", "chapter-5", "chapter-6", "chapter-6-5", "chapter-7",
];

let appData = {};
let currentScreen = "loader";
let typewriterStarted = false;
let musicStarted = false;
let screenHistory = [];
let activeMusicButton = null;

const backButtons = ["#btn-back", "#btn-back-2", "#btn-back-3", "#btn-back-4", "#btn-back-5", "#btn-back-6", "#btn-back-6-5"];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const showScreen = (screenId, { animate = true, pushHistory = true } = {}) => {
  const next = document.getElementById(screenId);
  const prev = document.getElementById(currentScreen);

  if (!next || screenId === currentScreen) return;

  if (pushHistory && currentScreen && currentScreen !== "loader") {
    screenHistory.push(currentScreen);
  }

  const finish = () => {
    SCREENS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("active", id === screenId);
    });
    currentScreen = screenId;
    updateProgressNav(screenId);
    onScreenEnter(screenId);
  };

  if (!animate || !window.gsap || !prev) {
    finish();
    return;
  }

  gsap.to(prev, {
    opacity: 0,
    y: -24,
    duration: 0.45,
    ease: "power2.inOut",
    onComplete: () => {
      prev.classList.remove("active");
      prev.style.opacity = "";
      prev.style.transform = "";

      next.classList.add("active");
      gsap.fromTo(
        next,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power2.out",
          onComplete: () => gsap.set(next, { clearProps: "opacity,transform" }),
        }
      );

      currentScreen = screenId;
      updateProgressNav(screenId);
      onScreenEnter(screenId);
    },
  });
};

window.showScreen = showScreen;

const onScreenEnter = (screenId) => {
  if (screenId === "chapter-3" && !typewriterStarted) startTypewriter();
  if (screenId === "chapter-5" && window.startPoetry) window.startPoetry(appData.poetry);
  if (screenId === "chapter-6" && window.startPromises) window.startPromises(appData.promises);
  if (screenId === "chapter-7" && window.animateFinaleEntrance) window.animateFinaleEntrance();

  if (CHAPTER_SCREENS.includes(screenId)) {
    $("#progress-nav")?.classList.add("visible");
    $("#audio-control")?.classList.add("visible");
  }
};

const updateProgressNav = (screenId) => {
  const idx = CHAPTER_SCREENS.indexOf(screenId);
  $$(".progress-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === idx);
    dot.classList.toggle("done", i < idx);
  });
};

const TILTS = ["left-2", "right-1", "left-1", "right-2", "none", "left-1", "right-1"];

const fillGallery = (gallery = []) => {
  const el = $("#polaroid-gallery");
  if (!el) return;

  el.innerHTML = gallery
    .map(
      (item, i) => `
    <article class="polaroid" data-tilt="${TILTS[i % TILTS.length]}" style="--appear-delay: ${i * 0.15}s">
      <div class="polaroid__img-wrapper">
        <img src="${item.image}" alt="${item.text}" class="polaroid__img" loading="lazy"
          onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'polaroid__placeholder',textContent:'📷'}))" />
      </div>
      <p class="polaroid__caption">${item.text}</p>
    </article>`
    )
    .join("");
};

const startTypewriter = () => {
  if (!window.animateTypewriter || typewriterStarted) return;
  typewriterStarted = true;

  const text = appData.letter || "Aquí va tu mensaje para ella…";
  const nextBtn = $("#chapter3-next");
  const cursor = $("#typewriter-cursor");

  animateTypewriter(text, () => {
    if (cursor) cursor.style.opacity = "0";
    if (nextBtn) {
      nextBtn.classList.remove("chapter__next--hidden");
      gsap?.fromTo(nextBtn, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 });
    }
  });
};

const renderMusicChapter = (musicChapter = {}) => {
  const el = $("#music-chapter-grid");
  if (!el) return;

  $("#music-chapter-title").textContent = musicChapter.title || "Canciones que me recuerdan a ti";
  $("#music-chapter-subtitle").textContent = musicChapter.subtitle || "";

  el.innerHTML = (musicChapter.tracks || [])
    .map(
      (track) => `
        <article class="music-card">
          <div class="music-card__cover">
            <img src="${track.cover || "assets/images/cover-placeholder.jpg"}" alt="${track.title}" loading="lazy" onerror="this.style.display='none'" />
            <button class="music-card__play" type="button" data-audio="${track.audio || ""}" aria-label="Reproducir ${track.title}">
              <span aria-hidden="true">▶</span>
            </button>
          </div>
          <div class="music-card__body">
            <h3 class="music-card__title">${track.title}</h3>
            <p class="music-card__artist">${track.artist}</p>
            <p class="music-card__desc">${track.description}</p>
          </div>
        </article>
      `
    )
    .join("");

  el.querySelectorAll(".music-card__play").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.audio;
      if (src) window.playMusicTrack?.(src, btn);
    });
  });
};

const initMusic = (musicConfig = {}) => {
  const audio = $("#bg-music");
  const source = $("#bg-music-source");
  const btn = $("#btn-audio");
  const hint = $(".audio-control__hint");
  const iconPlay = btn?.querySelector(".icon-play");
  const iconPause = btn?.querySelector(".icon-pause");

  const playlist = Array.isArray(musicConfig.playlist) && musicConfig.playlist.length
    ? musicConfig.playlist
    : musicConfig.src
      ? [musicConfig.src]
      : [];

  if (!audio || !playlist.length) return;

  let currentTrackIndex = 0;

  const setTrack = (index) => {
    currentTrackIndex = index;
    source.src = playlist[currentTrackIndex];
    audio.load();
  };

  const syncMusicCardButton = (button, isPlaying) => {
    if (!button) return;
    button.classList.toggle("is-playing", isPlaying);
    const icon = button.querySelector("span");
    if (icon) icon.textContent = isPlaying ? "❚❚" : "▶";
  };

  const setPlayingUI = (playing) => {
    btn?.classList.toggle("is-playing", playing);
    if (iconPlay) iconPlay.hidden = playing;
    if (iconPause) iconPause.hidden = !playing;
    btn?.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");

    if (activeMusicButton && activeMusicButton !== btn) {
      syncMusicCardButton(activeMusicButton, false);
    }

    if (playing && activeMusicButton) {
      syncMusicCardButton(activeMusicButton, true);
    } else if (!playing) {
      activeMusicButton = null;
    }
  };

  const playTrackSource = async (src, button = null) => {
    if (!src) return;

    if (activeMusicButton && activeMusicButton !== button) {
      syncMusicCardButton(activeMusicButton, false);
    }

    activeMusicButton = button;
    source.src = src;
    audio.load();

    try {
      await audio.play();
      musicStarted = true;
      setPlayingUI(true);
      if (button) syncMusicCardButton(button, true);
      if (hint) {
        hint.style.display = "inline-flex";
        hint.style.opacity = "1";
        hint.style.transform = "translateY(0)";
        setTimeout(hideHint, 2200);
      }
    } catch {
      setPlayingUI(false);
    }
  };

  window.playMusicTrack = playTrackSource;

  const hideHint = () => {
    if (!hint) return;
    hint.style.opacity = "0";
    hint.style.transform = "translateY(4px)";
    setTimeout(() => {
      hint.style.display = "none";
    }, 300);
  };

  const tryPlay = async () => {
    if (musicStarted) return;
    try {
      setTrack(0);
      await audio.play();
      musicStarted = true;
      setPlayingUI(true);
      if (hint) {
        hint.style.display = "inline-flex";
        hint.style.opacity = "1";
        hint.style.transform = "translateY(0)";
        setTimeout(hideHint, 2200);
      }
    } catch {
      setPlayingUI(false);
    }
  };

  const playNextTrack = async () => {
    if (currentTrackIndex < playlist.length - 1) {
      const nextIndex = currentTrackIndex + 1;
      setTrack(nextIndex);
      try {
        await audio.play();
        setPlayingUI(true);
      } catch {
        setPlayingUI(false);
      }
    }
  };

  audio.addEventListener("ended", () => {
    if (currentTrackIndex < playlist.length - 1) {
      playNextTrack();
    } else {
      setTrack(0);
      audio.pause();
      setPlayingUI(false);
      if (activeMusicButton) {
        syncMusicCardButton(activeMusicButton, false);
        activeMusicButton = null;
      }
    }
  });

  btn?.addEventListener("click", async () => {
    if (audio.paused) {
      await audio.play();
      musicStarted = true;
      setPlayingUI(true);
      if (hint) {
        hint.style.display = "inline-flex";
        hint.style.opacity = "1";
        hint.style.transform = "translateY(0)";
        setTimeout(hideHint, 2200);
      }
    } else {
      audio.pause();
      setPlayingUI(false);
      if (hint) {
        hint.style.display = "inline-flex";
        hint.style.opacity = "1";
        hint.style.transform = "translateY(0)";
        setTimeout(hideHint, 2200);
      }
    }
  });

  setTrack(0);

  if (musicConfig.autoplay) {
    $("#btn-start")?.addEventListener("click", tryPlay, { once: true });
  }
};

const loadContent = async () => {
  try {
    const res = await fetch("data/content.json");
    appData = await res.json();

    const { intro, celebration, proposal } = appData;

    if (intro) {
      $("#loader-title").textContent = intro.title || "Hola, amor ❤️";
      $("#loader-subtitle").textContent = intro.subtitle || "";
      $("#loader-hint").textContent = intro.hint || "Ponte cómoda y sube el volumen.";
    }

    fillGallery(appData.gallery);
    window.renderTimeline?.(appData.timeline);
    window.renderReasons?.(appData.reasons);
    renderMusicChapter(appData.musicChapter);

    if (proposal) {
      $("#finale-prelude").textContent = proposal.prelude || "Llegó el momento";
      $("#finale-hint").textContent = proposal.noGoneHint || "Parece que solo queda una opción… 💕";
      window.initFinale?.(proposal);
    }

    if (celebration) {
      $("#celebration-title").textContent = celebration.title || "¡Te quiero!";
      $("#celebration-subtitle").textContent = celebration.subtitle || "";
      $("#celebration-signature").textContent = celebration.signature || "";
    }

    initMusic(appData.music);
  } catch (e) {
    console.error("Error cargando content.json:", e);
  }
};

const goBack = () => {
  const previousScreen = screenHistory.pop();
  if (!previousScreen) return;
  showScreen(previousScreen, { animate: true, pushHistory: false });
};

const initListeners = () => {
  $("#btn-start")?.addEventListener("click", () => showScreen("chapter-1"));
  backButtons.forEach((selector) => {
    $(selector)?.addEventListener("click", goBack);
  });

  $$(".chapter__next").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.next;
      if (next) showScreen(next);
    });
  });
};

loadContent().then(initListeners);
