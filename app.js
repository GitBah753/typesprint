(() => {
  "use strict";

  const ROUND_SECONDS = 30;
  const DAILY_ROUND_LIMIT = 5;
  const POINTS_PER_ROUND_CAP = 50;
  const STORE_KEY = "typesprint-prototype-v1";
  const PROMPTS = [
    "Steady hands and clear focus make each small practice round count.",
    "Good typing comes from accuracy first and speed that grows with rhythm.",
    "A short sprint can reveal how calmly you work under a simple timer.",
    "Practice is local here: no cash, no account, and no hidden reward promise.",
    "Breathe, read the prompt once, then let your fingers build a clean pace.",
    "Small improvements become visible when every round has an honest score."
  ];

  const $ = (id) => document.getElementById(id);
  const ui = {
    points: $("pointsBalance"), remaining: $("dailyRemaining"), best: $("bestWpm"),
    status: $("roundStatus"), timer: $("timer"), prompt: $("prompt"), input: $("typingInput"),
    start: $("startButton"), reset: $("resetDataButton"), results: $("results"),
    resultWpm: $("resultWpm"), resultAccuracy: $("resultAccuracy"), resultPoints: $("resultPoints"), resultNote: $("resultNote")
  };
  let timerId = null;
  let round = null;

  function localDate() { return new Date().toLocaleDateString("en-CA"); }
  function safeNumber(value) { return Number.isFinite(value) && value >= 0 ? value : 0; }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      const freshDay = saved.date === localDate();
      return {
        date: localDate(),
        roundsToday: freshDay ? Math.min(safeNumber(saved.roundsToday), DAILY_ROUND_LIMIT) : 0,
        prototypePoints: safeNumber(saved.prototypePoints),
        bestWpm: safeNumber(saved.bestWpm)
      };
    } catch { return { date: localDate(), roundsToday: 0, prototypePoints: 0, bestWpm: 0 }; }
  }
  let state = loadState();
  function saveState() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  function updateDashboard() {
    const left = Math.max(0, DAILY_ROUND_LIMIT - state.roundsToday);
    ui.points.textContent = String(state.prototypePoints);
    ui.remaining.textContent = `${left} left`;
    ui.best.textContent = state.bestWpm ? String(state.bestWpm) : "—";
    ui.start.disabled = Boolean(round) || left === 0;
    if (!round && left === 0) ui.status.textContent = "Daily prototype limit reached. Return tomorrow.";
  }
  function secureIndex(max) {
    const bytes = new Uint32Array(1);
    crypto.getRandomValues(bytes);
    return bytes[0] % max;
  }
  function calculateWpm(chars, elapsedSeconds) {
    return Math.max(0, Math.floor((chars / 5) / (Math.max(1, elapsedSeconds) / 60)));
  }
  function calculateAccuracy(typed, target) {
    if (!typed.length) return 0;
    let correct = 0;
    for (let i = 0; i < typed.length; i += 1) if (typed[i] === target[i]) correct += 1;
    return Math.round((correct / typed.length) * 100);
  }
  function calculatePoints(wpm, accuracy) {
    return Math.min(POINTS_PER_ROUND_CAP, Math.max(0, Math.floor(wpm * (accuracy / 100))));
  }
  function renderTimer(seconds) { ui.timer.textContent = `00:${String(Math.max(0, seconds)).padStart(2, "0")}`; }
  function finishRound(reason = "complete") {
    if (!round) return;
    clearInterval(timerId);
    const activeRound = round;
    round = null;
    const elapsed = Math.min(ROUND_SECONDS, Math.max(1, (Date.now() - activeRound.startedAt) / 1000));
    const typed = ui.input.value;
    const wpm = reason === "invalid" ? 0 : calculateWpm(typed.length, elapsed);
    const accuracy = reason === "invalid" ? 0 : calculateAccuracy(typed, activeRound.target);
    const points = reason === "complete" ? calculatePoints(wpm, accuracy) : 0;
    state.roundsToday += 1;
    state.prototypePoints += points;
    state.bestWpm = Math.max(state.bestWpm, wpm);
    saveState();
    ui.input.disabled = true;
    ui.resultWpm.textContent = String(wpm);
    ui.resultAccuracy.textContent = `${accuracy}%`;
    ui.resultPoints.textContent = String(points);
    ui.resultNote.textContent = reason === "invalid"
      ? "Round ended without points because focus or trusted typing was interrupted."
      : points ? "Logged locally as non-cash prototype points." : "No points this time—accuracy and speed both affect the score.";
    ui.results.hidden = false;
    ui.status.textContent = reason === "invalid" ? "Round invalidated" : "Round complete";
    updateDashboard();
  }
  function startRound() {
    state = loadState();
    if (state.roundsToday >= DAILY_ROUND_LIMIT || round) { updateDashboard(); return; }
    ui.results.hidden = true;
    ui.input.value = "";
    const target = PROMPTS[secureIndex(PROMPTS.length)];
    round = { target, startedAt: Date.now(), inputEvents: 0, lastInputAt: 0 };
    ui.prompt.textContent = target;
    ui.input.disabled = false;
    ui.input.focus();
    ui.status.textContent = "Round live — type the prompt exactly";
    renderTimer(ROUND_SECONDS);
    updateDashboard();
    timerId = setInterval(() => {
      if (!round) return;
      const left = Math.ceil(ROUND_SECONDS - ((Date.now() - round.startedAt) / 1000));
      renderTimer(left);
      if (left <= 0) finishRound("complete");
    }, 200);
  }
  ui.start.addEventListener("click", startRound);
  ui.input.addEventListener("paste", (event) => { event.preventDefault(); if (round) finishRound("invalid"); });
  ui.input.addEventListener("beforeinput", (event) => {
    if (!round) return;
    if (!event.isTrusted || event.inputType === "insertFromPaste" || event.inputType === "insertFromDrop") {
      event.preventDefault(); finishRound("invalid");
    }
  });
  ui.input.addEventListener("input", (event) => {
    if (!round) return;
    if (!event.isTrusted) { finishRound("invalid"); return; }
    const now = performance.now();
    round.inputEvents += 1;
    // Soft anomaly check: visible keyboard input should not arrive as a huge instant burst.
    if (ui.input.value.length > round.target.length || (round.inputEvents > 3 && now - round.lastInputAt < 3)) {
      finishRound("invalid"); return;
    }
    round.lastInputAt = now;
    if (ui.input.value === round.target) finishRound("complete");
  });
  document.addEventListener("visibilitychange", () => { if (round && document.hidden) finishRound("invalid"); });
  ui.reset.addEventListener("click", () => {
    if (!window.confirm("Clear locally stored prototype points and daily rounds?")) return;
    clearInterval(timerId); round = null; localStorage.removeItem(STORE_KEY); state = loadState();
    ui.input.value = ""; ui.input.disabled = true; ui.prompt.textContent = "Press Start to receive a prompt.";
    ui.results.hidden = true; ui.status.textContent = "Local prototype data reset"; renderTimer(ROUND_SECONDS); updateDashboard();
  });
  renderTimer(ROUND_SECONDS);
  updateDashboard();
  window.TypeSprint = { calculateWpm, calculateAccuracy, calculatePoints }; // inspectable prototype contract
})();
