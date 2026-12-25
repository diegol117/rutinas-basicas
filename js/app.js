let activeRoutine = "todas";
let activeCategory = "Todos";
let searchQuery = "";

const routineMenuBtn = document.getElementById("routineMenuBtn");
const routineMenu = document.getElementById("routineMenu");
const routineCurrentLabel = document.getElementById("routineCurrentLabel");
const routineCurrentCount = document.getElementById("routineCurrentCount");
const filterBar = document.getElementById("filterBar");
const grid = document.getElementById("exerciseGrid");
const searchInput = document.getElementById("searchInput");
const totalCountEl = document.getElementById("totalCount");
const groupCountEl = document.getElementById("groupCount");
const visibleCountEl = document.getElementById("visibleCount");
const footerRoutineLabel = document.getElementById("footerRoutineLabel");
const heroSubtitle = document.getElementById("heroSubtitle");

function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getRoutineExercises() {
  if (activeRoutine === "todas") return EXERCISES;
  return EXERCISES.filter((e) => e.routine === activeRoutine);
}

function setRoutineMenuOpen(open) {
  routineMenu.classList.toggle("open", open);
  routineMenuBtn.setAttribute("aria-expanded", String(open));
}

function renderRoutines() {
  const currentMeta = ROUTINES.find((r) => r.id === activeRoutine) || ROUTINES[0];
  const currentPool = getRoutineExercises();
  routineCurrentLabel.textContent = currentMeta.label;
  routineCurrentCount.textContent = currentPool.length;

  routineMenu.innerHTML = "";
  ROUTINES.forEach((rt) => {
    const count = rt.id === "todas"
      ? EXERCISES.length
      : EXERCISES.filter((e) => e.routine === rt.id).length;

    const item = document.createElement("button");
    item.type = "button";
    item.role = "menuitemradio";
    item.ariaChecked = String(activeRoutine === rt.id);
    item.className = `routine-menu-item ${activeRoutine === rt.id ? "active" : ""}`;
    item.innerHTML = `<span>${rt.label}</span><span class="count">${count}</span>`;
    item.addEventListener("click", () => {
      activeRoutine = rt.id;
      const availableCats = new Set(getRoutineExercises().map((e) => e.category));
      if (activeCategory !== "Todos" && !availableCats.has(activeCategory)) {
        activeCategory = "Todos";
      }
      setRoutineMenuOpen(false);
      renderRoutines();
      renderFilters();
      renderHeaderMeta();
      renderCards();
    });
    routineMenu.appendChild(item);
  });
}

routineMenuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = routineMenu.classList.contains("open");
  setRoutineMenuOpen(!isOpen);
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".routine-switcher")) {
    setRoutineMenuOpen(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setRoutineMenuOpen(false);
});

function renderFilters() {
  const pool = getRoutineExercises();
  filterBar.innerHTML = "";

  CATEGORIES.forEach((cat) => {
    const count = cat === "Todos"
      ? pool.length
      : pool.filter((e) => e.category === cat).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn ${activeCategory === cat ? "active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", activeCategory === cat);
    btn.innerHTML = `${cat} <span class="count">${count}</span>`;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderFilters();
      renderCards();
    });
    filterBar.appendChild(btn);
  });
}

function renderHeaderMeta() {
  const pool = getRoutineExercises();
  const uniqueGroups = new Set(pool.map((e) => e.category));
  totalCountEl.textContent = pool.length;
  groupCountEl.textContent = uniqueGroups.size;

  if (activeRoutine === "todas") {
    footerRoutineLabel.textContent = "Biblioteca de Ejercicios · Todas las rutinas";
    heroSubtitle.textContent = "Mostrando Pesos ligeros y Poleas agrupados por grupo muscular. Por defecto permanecen pausados en su primer fotograma.";
  } else if (activeRoutine === "pesos-ligeros") {
    footerRoutineLabel.textContent = "Rutina con Pesos ligeros · Biblioteca de Ejercicios";
    heroSubtitle.textContent = "Rutina con pesos ligeros (mancuernas) agrupada por grupo muscular.";
  } else {
    footerRoutineLabel.textContent = "Rutina de Poleas · Biblioteca de Ejercicios";
    heroSubtitle.textContent = "Rutina de poleas y cable agrupada por grupo muscular.";
  }
}

function pauseAllOtherVideos(currentVideo) {
  document.querySelectorAll("video.exercise-video").forEach((vid) => {
    if (vid !== currentVideo && !vid.paused) {
      vid.pause();
    }
  });
}

function createCardElement(ex, num) {
  const card = document.createElement("article");
  card.className = "card";
  card.style.setProperty("--card-accent", CATEGORY_COLORS[ex.category] || "var(--accent)");

  card.innerHTML = `
    <div>
      <div class="card-header">
        <span class="badge">
          <span class="badge-dot"></span>
          ${ex.category} · ${ex.routineLabel}
        </span>
        <span class="card-index">${num}</span>
      </div>
      <h2>${ex.title}</h2>
    </div>

    <div class="video-stage">
      <video
        class="exercise-video"
        src="${ex.video}#t=0.001"
        preload="metadata"
        playsinline
        loop
        muted
      ></video>
      <button type="button" class="play-overlay-btn" aria-label="Reproducir ${ex.title}">
        <span class="play-icon" aria-hidden="true">▶</span>
        <span>Reproducir</span>
      </button>
    </div>

    <div class="card-footer">
      <div class="video-actions">
        <button type="button" class="ctrl-btn toggle-play-btn">Reproducir</button>
        <button type="button" class="ctrl-btn loop-btn active" title="Repetir en bucle">Bucle</button>
      </div>
      <a class="card-cta" href="${ex.url}" target="_blank" rel="noopener noreferrer">
        Guía
        <svg class="arrow-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="7" y1="17" x2="17" y2="7"></line>
          <polyline points="7 7 17 7 17 17"></polyline>
        </svg>
      </a>
    </div>
  `;

  const video = card.querySelector("video.exercise-video");
  const overlayBtn = card.querySelector(".play-overlay-btn");
  const toggleBtn = card.querySelector(".toggle-play-btn");
  const loopBtn = card.querySelector(".loop-btn");

  const updateUI = () => {
    const isPlaying = !video.paused && !video.ended;
    card.classList.toggle("is-playing", isPlaying);
    toggleBtn.textContent = isPlaying ? "Pausar" : "Reproducir";
    overlayBtn.querySelector("span:last-child").textContent = isPlaying ? "Pausar" : "Reproducir";
    overlayBtn.querySelector(".play-icon").textContent = isPlaying ? "❚❚" : "▶";
  };

  const togglePlay = () => {
    if (video.paused) {
      pauseAllOtherVideos(video);
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    updateUI();
  };

  overlayBtn.addEventListener("click", togglePlay);
  toggleBtn.addEventListener("click", togglePlay);
  video.addEventListener("click", togglePlay);
  video.addEventListener("play", updateUI);
  video.addEventListener("pause", updateUI);
  video.addEventListener("ended", updateUI);

  loopBtn.addEventListener("click", () => {
    video.loop = !video.loop;
    loopBtn.classList.toggle("active", video.loop);
  });

  return card;
}

function renderCards() {
  const q = normalizeText(searchQuery.trim());
  const pool = getRoutineExercises();

  const filtered = pool.filter((ex) => {
    const matchesCat = activeCategory === "Todos" || ex.category === activeCategory;
    const matchesSearch = !q ||
      normalizeText(ex.title).includes(q) ||
      normalizeText(ex.category).includes(q) ||
      normalizeText(ex.routineLabel).includes(q);
    return matchesCat && matchesSearch;
  });

  visibleCountEl.textContent = `Mostrando ${filtered.length} de ${pool.length}`;
  grid.innerHTML = "";

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">No se encontraron ejercicios para tu búsqueda actual.</div>`;
    return;
  }

  const orderedCategories = activeCategory === "Todos"
    ? CATEGORIES.filter((c) => c !== "Todos")
    : [activeCategory];

  let globalIndex = 0;

  orderedCategories.forEach((cat) => {
    const items = filtered.filter((ex) => ex.category === cat);
    if (items.length === 0) return;

    const section = document.createElement("section");
    section.className = "group-section";
    section.style.setProperty("--group-accent", CATEGORY_COLORS[cat] || "var(--accent)");

    const header = document.createElement("div");
    header.className = "group-header";
    header.innerHTML = `
      <div class="group-title-wrap">
        <span class="group-dot"></span>
        <h2 class="group-title">${cat}</h2>
      </div>
      <span class="group-count">${items.length} ${items.length === 1 ? "ejercicio" : "ejercicios"}</span>
    `;

    const groupGrid = document.createElement("div");
    groupGrid.className = "grid";

    items.forEach((ex) => {
      globalIndex += 1;
      const num = String(globalIndex).padStart(2, "0");
      groupGrid.appendChild(createCardElement(ex, num));
    });

    section.appendChild(header);
    section.appendChild(groupGrid);
    grid.appendChild(section);
  });
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderCards();
});

renderRoutines();
renderFilters();
renderHeaderMeta();
renderCards();
