(() => {
  "use strict";

  const areas = [
    { id: "tres", name: "Tiro de Tres", emoji: "🎯", met: 6.5, kcal: 0.28 },
    { id: "media", name: "Media Distancia", emoji: "🏹", met: 6, kcal: 0.24 },
    { id: "entrada", name: "Entrada a Canasta", emoji: "⚡", met: 7.5, kcal: 0.35 },
    { id: "manejo", name: "Manejo de Balón", emoji: "🏀", met: 6.5, kcal: 0.2 },
    { id: "movilidad", name: "Movilidad", emoji: "🤸", met: 4, kcal: 0.18 },
    { id: "defensa", name: "Defensa", emoji: "🛡️", met: 8.2, kcal: 0.4 },
    { id: "rebote", name: "Rebote", emoji: "💪", met: 7.2, kcal: 0.35 },
    { id: "posicionamiento", name: "Posicionamiento", emoji: "📍", met: 5.8, kcal: 0.25 },
    { id: "gimnasio", name: "Gimnasio", emoji: "🏋️", met: 6, kcal: 0.45, gym: true }
  ];

  const defaultDrills = {
    tres: [
      ["Catch & Shoot (5 posiciones)", "Tiros tras recepción desde esquinas, 45° y frontal."],
      ["Triple tras bote", "Crea espacio con un bote y lanza equilibrado."],
      ["Triples en fatiga", "Sprint de línea de fondo al arco y lanzamiento inmediato."]
    ],
    media: [
      ["Tiro tras finta de salida", "Finta, bote lateral y tiro de 4-5 metros."],
      ["Tiro desde los codos", "Recepción y lanzamiento rápido desde ambas esquinas de tiro libre."],
      ["Pull-up tras bloqueo", "Simula salir de bloqueo y frena en dos tiempos para tirar."]
    ],
    entrada: [
      ["Bandeja mano dominante / débil", "Alterna ambos lados protegiendo el balón con el cuerpo."],
      ["Eurostep + finalización", "Cambio de dirección en dos pasos evitando al defensor."],
      ["Bomba (floater)", "Entrada rápida y lanzamiento bombeado antes de llegar al aro."]
    ],
    manejo: [
      ["Bote bajo y cambios", "Series de 30 segundos sin mirar el balón."],
      ["Manejo con dos balones", "Bote simultáneo y alterno cambiando ritmos."],
      ["Ataque a conos", "Zigzag explosivo superando obstáculos sin perder el bote."]
    ],
    movilidad: [
      ["Movilidad de cadera y tobillos", "Trabaja cadera, dorsiflexión de tobillo y movilidad torácica."],
      ["Estabilidad unipodal", "Aterriza a una pierna manteniendo el equilibrio."],
      ["Cambios de apoyo", "Trabajo de pies sin balón y con rango articular controlado."]
    ],
    defensa: [
      ["Desplazamiento lateral", "Mantén cadera baja y no cruces los pies."],
      ["Closeout", "Sprint de recuperación frenando frente al tirador."],
      ["Negación de pase", "Corta líneas de pase sin perder visión del balón y del jugador."]
    ],
    rebote: [
      ["Box-out", "Cierra al bloqueador y salta a dos manos."],
      ["Rebote ofensivo + palmeo", "Salta en segundo esfuerzo para finalizar."],
      ["Rebote + pase de apertura", "Asegura el balón y busca un pase largo a la banda."]
    ],
    posicionamiento: [
      ["Cortes puerta atrás", "Lee el sobremarcaje y corta hacia el aro."],
      ["Spacing y relocalización", "Muévete a la esquina o 45° cuando un compañero penetra."],
      ["Ocupación del poste bajo", "Gana posición y ofrece un ángulo claro de pase."]
    ],
    gimnasio: [
      ["Sentadillas / prensa de piernas", "Fuerza de tren inferior para salto y defensa."],
      ["Press banca / flexiones", "Potencia de empuje para absorber contactos."],
      ["Peso muerto rumano / hip thrust", "Trabaja la cadena posterior."],
      ["Core antirotación", "Estabilidad del tronco y control corporal."]
    ]
  };

  const $ = (id) => document.getElementById(id);
  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  };
  const storedHistory = read("bp_history", []);
  const storedDrills = read("bp_custom_drills", {});
  const state = {
    areaId: "tres",
    drillIndex: 0,
    hits: 0,
    misses: 0,
    seconds: 0,
    startedAt: null,
    repKcal: 0,
    actions: [],
    weight: Number(read("bp_weight", 75)) || 75,
    customDrills: storedDrills && typeof storedDrills === "object" && !Array.isArray(storedDrills) ? storedDrills : {},
    history: Array.isArray(storedHistory) ? storedHistory : [],
    timer: null
  };

  const currentArea = () => areas.find((area) => area.id === state.areaId);
  const getDrills = () => [
    ...(defaultDrills[state.areaId] || []).map(([name, desc]) => ({ name, desc })),
    ...(Array.isArray(state.customDrills[state.areaId]) ? state.customDrills[state.areaId] : [])
  ];
  const elapsed = () => state.seconds + (state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0);
  const timeLabel = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const totalKcal = () => {
    const area = currentArea();
    return (area.met * 3.5 * state.weight / 200) * (elapsed() / 60) + state.repKcal;
  };
  const persistSession = () => {
    state.seconds = elapsed();
    if (state.startedAt) state.startedAt = Date.now();
    localStorage.setItem("bp_session", JSON.stringify({
      areaId: state.areaId, drillIndex: state.drillIndex, hits: state.hits, misses: state.misses,
      seconds: state.seconds, repKcal: state.repKcal, actions: state.actions
    }));
  };

  function renderAreas() {
    const grid = $("areaGrid");
    grid.replaceChildren();
    for (const area of areas) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `area-button${area.id === state.areaId ? " selected" : ""}`;
      button.setAttribute("aria-pressed", String(area.id === state.areaId));
      const icon = document.createElement("span");
      icon.textContent = area.emoji;
      button.append(icon, document.createTextNode(area.name));
      button.addEventListener("click", () => selectArea(area.id));
      grid.append(button);
    }
    $("areaHeading").textContent = currentArea().name;
    $("metBadge").textContent = `${currentArea().met} MET`;
    $("gymFields").hidden = !currentArea().gym;
    $("hitsLabel").textContent = currentArea().gym ? "Series OK" : "Aciertos";
    $("missesLabel").textContent = currentArea().gym ? "Fallos" : "Errores";
    $("hitButtonLabel").textContent = currentArea().gym ? "SERIE OK" : "ACIERTO";
    $("missButtonLabel").textContent = currentArea().gym ? "SERIE FALLIDA" : "ERROR";
    renderDrills();
  }

  function renderDrills() {
    const drills = getDrills();
    const select = $("drillSelect");
    select.replaceChildren();
    drills.forEach((drill, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = drill.name;
      select.append(option);
    });
    if (state.drillIndex >= drills.length) state.drillIndex = 0;
    select.value = String(state.drillIndex);
    $("drillDescription").textContent = drills[state.drillIndex]?.desc || "Añade un ejercicio para empezar.";
  }

  function renderStats() {
    const count = state.hits + state.misses;
    $("hitsCount").textContent = String(state.hits);
    $("missesCount").textContent = String(state.misses);
    $("accuracy").textContent = `${count ? Math.round(state.hits / count * 100) : 0}%`;
    $("timerDisplay").textContent = timeLabel(elapsed());
    $("sessionKcal").textContent = totalKcal().toFixed(1);
    const today = new Date().toDateString();
    const todayCalories = state.history.filter((item) => new Date(item.createdAt).toDateString() === today).reduce((sum, item) => sum + item.kcal, 0);
    $("todayKcal").textContent = String(Math.round(todayCalories + totalKcal()));
  }

  function renderHistory() {
    const history = state.history;
    const hits = history.reduce((sum, item) => sum + item.hits, 0);
    const misses = history.reduce((sum, item) => sum + item.misses, 0);
    const kcal = history.reduce((sum, item) => sum + item.kcal, 0);
    $("totalHits").textContent = String(hits);
    $("totalMisses").textContent = String(misses);
    $("totalKcal").textContent = String(Math.round(kcal));
    const list = $("historyList");
    list.replaceChildren();
    if (!history.length) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = "Todavía no hay sesiones guardadas.";
      list.append(empty);
      return;
    }
    [...history].reverse().forEach((item) => {
      const row = document.createElement("article");
      row.className = "history-item";
      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = `${item.emoji} ${item.drillName}`;
      const meta = document.createElement("p");
      meta.className = "history-meta";
      meta.textContent = `${item.areaName} · ${new Date(item.createdAt).toLocaleString("es-ES")} · ${timeLabel(item.seconds)}`;
      details.append(title, meta);
      const result = document.createElement("div");
      result.className = "history-result";
      const hits = document.createElement("span");
      hits.className = "green";
      hits.textContent = `${Number(item.hits) || 0} ✓`;
      const misses = document.createElement("span");
      misses.className = "red";
      misses.textContent = `${Number(item.misses) || 0} ✕`;
      const calories = document.createElement("span");
      calories.className = "orange";
      calories.textContent = `${(Number(item.kcal) || 0).toFixed(1)} kcal`;
      result.append(hits, document.createTextNode(" / "), misses, document.createElement("br"), calories);
      row.append(details, result);
      list.append(row);
    });
  }

  function selectArea(id) {
    if (!areas.some((area) => area.id === id)) return;
    state.areaId = id;
    state.drillIndex = 0;
    renderAreas();
    persistSession();
    renderStats();
  }

  function setTimer(running) {
    if (running) {
      if (!state.startedAt) state.startedAt = Date.now();
      $("timerButton").textContent = "⏸ Pausar";
      if (!state.timer) state.timer = window.setInterval(() => { persistSession(); renderStats(); }, 1000);
    } else {
      state.seconds = elapsed();
      state.startedAt = null;
      window.clearInterval(state.timer);
      state.timer = null;
      $("timerButton").textContent = state.seconds ? "▶ Reanudar" : "▶ Iniciar";
      persistSession();
      renderStats();
    }
  }

  function record(type) {
    if (!state.startedAt && state.seconds === 0) setTimer(true);
    let kcal = currentArea().kcal;
    if (currentArea().gym) {
      const reps = Math.max(1, Number($("gymReps").value) || 12);
      const weight = Math.max(0, Number($("gymWeight").value) || 0);
      kcal *= reps / 5 * (1 + weight / 100);
    }
    if (type === "miss") kcal *= 0.7;
    state[type === "hit" ? "hits" : "misses"] += 1;
    state.repKcal += kcal;
    state.actions.push({ type, kcal });
    persistSession();
    renderStats();
  }

  function resetSession() {
    setTimer(false);
    state.seconds = 0;
    state.hits = 0;
    state.misses = 0;
    state.repKcal = 0;
    state.actions = [];
    $("timerButton").textContent = "▶ Iniciar";
    persistSession();
    renderStats();
  }

  $("drillSelect").addEventListener("change", (event) => {
    state.drillIndex = Number(event.target.value) || 0;
    $("drillDescription").textContent = getDrills()[state.drillIndex]?.desc || "";
    persistSession();
  });
  $("timerButton").addEventListener("click", () => setTimer(!state.startedAt));
  $("resetTimerButton").addEventListener("click", () => {
    setTimer(false);
    state.seconds = 0;
    $("timerButton").textContent = "▶ Iniciar";
    persistSession();
    renderStats();
  });
  $("hitButton").addEventListener("click", () => record("hit"));
  $("missButton").addEventListener("click", () => record("miss"));
  $("undoButton").addEventListener("click", () => {
    const action = state.actions.pop();
    if (!action) return;
    state[action.type === "hit" ? "hits" : "misses"] = Math.max(0, state[action.type === "hit" ? "hits" : "misses"] - 1);
    state.repKcal = Math.max(0, state.repKcal - action.kcal);
    persistSession();
    renderStats();
  });
  $("resetSessionButton").addEventListener("click", resetSession);
  $("saveSessionButton").addEventListener("click", () => {
    const seconds = elapsed();
    if (!state.hits && !state.misses && !seconds) {
      alert("Registra un acierto, un error o tiempo antes de guardar.");
      return;
    }
    const area = currentArea();
    const drill = getDrills()[state.drillIndex];
    state.history.push({
      areaName: area.name, emoji: area.emoji, drillName: drill?.name || "Sesión",
      hits: state.hits, misses: state.misses, seconds, kcal: totalKcal(), createdAt: new Date().toISOString()
    });
    localStorage.setItem("bp_history", JSON.stringify(state.history));
    resetSession();
    renderHistory();
    alert("¡Sesión guardada en el historial!");
  });
  $("clearHistoryButton").addEventListener("click", () => {
    if (!state.history.length || !confirm("¿Seguro que quieres borrar todo el historial?")) return;
    state.history = [];
    localStorage.removeItem("bp_history");
    renderHistory();
    renderStats();
  });
  $("bodyWeight").value = String(state.weight);
  $("bodyWeight").addEventListener("change", (event) => {
    state.weight = Math.min(200, Math.max(30, Number(event.target.value) || 75));
    event.target.value = String(state.weight);
    localStorage.setItem("bp_weight", JSON.stringify(state.weight));
    renderStats();
  });

  document.querySelectorAll(".nav-button").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll(".nav-button").forEach((item) => {
      item.classList.toggle("active", item === button);
      if (item === button) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    document.querySelectorAll(".view").forEach((view) => {
      const active = view.id === `view-${button.dataset.view}`;
      view.classList.toggle("active", active);
      view.hidden = !active;
    });
    if (button.dataset.view === "history") renderHistory();
  }));

  const dialog = $("drillDialog");
  $("addDrillButton").addEventListener("click", () => dialog.showModal());
  $("drillForm").addEventListener("submit", (event) => {
    if (event.submitter?.id !== "saveDrillButton") return;
    event.preventDefault();
    const name = $("newDrillName").value.trim();
    if (!name) return;
    if (!Array.isArray(state.customDrills[state.areaId])) state.customDrills[state.areaId] = [];
    state.customDrills[state.areaId].push({ name, desc: $("newDrillDescription").value.trim() || "Ejercicio personalizado." });
    localStorage.setItem("bp_custom_drills", JSON.stringify(state.customDrills));
    state.drillIndex = getDrills().length - 1;
    renderDrills();
    $("drillForm").reset();
    dialog.close();
    persistSession();
  });

  const savedSession = read("bp_session", null);
  if (savedSession && typeof savedSession === "object") {
    if (areas.some((area) => area.id === savedSession.areaId)) state.areaId = savedSession.areaId;
    state.drillIndex = Math.max(0, Number(savedSession.drillIndex) || 0);
    state.hits = Math.max(0, Number(savedSession.hits) || 0);
    state.misses = Math.max(0, Number(savedSession.misses) || 0);
    state.seconds = Math.max(0, Number(savedSession.seconds) || 0);
    state.repKcal = Math.max(0, Number(savedSession.repKcal) || 0);
    state.actions = Array.isArray(savedSession.actions) ? savedSession.actions : [];
  }
  renderAreas();
  renderHistory();
  renderStats();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js")
      .then(() => { $("offlineStatus").textContent = "✅ App lista para uso sin conexión. Tus datos se guardan en este dispositivo."; })
      .catch(() => { $("offlineStatus").textContent = "Para activar el modo sin conexión, abre la app mediante HTTPS o localhost."; });
  } else {
    $("offlineStatus").textContent = "Este navegador no admite Service Workers; la app sigue funcionando online.";
  }

  let installPrompt;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    $("installButton").hidden = false;
  });
  $("installButton").addEventListener("click", async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    installPrompt = null;
    $("installButton").hidden = true;
  });
  window.addEventListener("appinstalled", () => { $("installButton").hidden = true; });
})();
