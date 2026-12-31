// Arcade data, saved profile, game rules, and the static-page interface.
let COLS = 20;
let ROWS = 20;
const ADVENTURE_WORLD_SIZE = 60;
const SAVE_KEY = "snake-arcade-save-v1";

const worlds = [
  { name: "Green Valley", icon: "❋", tone: "#b6f36a", description: "Easy does it. Your first steps start here.", palette: { board: "#151a13", grid: "#252d20", wall: "#557741", wallAlt: "#456334", wallLight: "#91bd62" } },
  { name: "Desert Kingdom", icon: "☼", tone: "#f2b35f", description: "Warm sands and sharper turns.", palette: { board: "#1d1812", grid: "#33271c", wall: "#9b6742", wallAlt: "#765036", wallLight: "#d49a5e" } },
  { name: "Frozen Lands", icon: "❄", tone: "#82d8ed", description: "Keep your cool in the narrow passages.", palette: { board: "#121a20", grid: "#202d34", wall: "#477c91", wallAlt: "#356477", wallLight: "#91d1e4" } },
  { name: "Neon City", icon: "▣", tone: "#d091ff", description: "Bright lights. No room for autopilot.", palette: { board: "#17131d", grid: "#2b2034", wall: "#784b9b", wallAlt: "#603a83", wallLight: "#c27bed" } },
  { name: "Shadow Realm", icon: "◉", tone: "#ff7d84", description: "A maze for the brave and very focused.", palette: { board: "#1c1418", grid: "#302126", wall: "#894650", wallAlt: "#6d343e", wallLight: "#df7781" } },
];

const modeInfo = {
  adventure: { title: "Adventure", symbol: "◈", tag: "LEVEL BY LEVEL", description: "Explore a 60×60 world. The camera follows your snake as new parts of the map come into view.", objective: "Explore, collect the target, and reach the true edge of the world only when you get there.", speed: 1 },
  classic: { title: "Classic", symbol: "↗", tag: "ENDLESS ARCADE", description: "The original rules: eat, grow, and see how long you can keep your tail out of the way.", objective: "Collect as many apples as you can. The board wraps at the edges.", speed: 1 },
  time: { title: "Time Attack", symbol: "◷", tag: "60 SECOND SPRINT", description: "The clock is ticking. Stack up points before your minute in the arcade is up.", objective: "Score as much as possible before time runs out.", speed: 1.12 },
  survival: { title: "Survival", symbol: "⚡", tag: "RAMPING SPEED", description: "Stay alive as the pace climbs every few apples. How long can you hang on?", objective: "Survive as long as possible. Speed ramps every 5 apples.", speed: 1.1 },
  challenge: { title: "Challenge", symbol: "✦", tag: "SPECIAL OBJECTIVE", description: "A 45-second dash through the current map. Collect the target and make it back in one piece.", objective: "Collect the level target before the 45-second timer ends.", speed: 1.08 },
};

const skins = [
  { id: "classic", name: "Classic Green", color: "#91e75a", requirement: null },
  { id: "blue", name: "Arcade Blue", color: "#60b8ff", requirement: "First Apple" },
  { id: "red", name: "Hot Shot", color: "#ff6d68", requirement: "High Scorer" },
  { id: "purple", name: "Moon Glow", color: "#c08bff", requirement: "World Explorer" },
  { id: "yellow", name: "Golden Hour", color: "#ffd15f", requirement: "Golden Hunter" },
  { id: "cyan", name: "Ice Pop", color: "#63e6d5", requirement: "Survival Expert" },
  { id: "neon", name: "Night Shift", color: "#fa72e4", requirement: "Challenge Accepted" },
];

const achievementDefs = [
  { id: "first-apple", name: "First Apple", detail: "Pick up your very first apple.", icon: "🍎", test: (p) => p.totalApples >= 1, reward: "Arcade Blue skin" },
  { id: "first-level", name: "Snake Beginner", detail: "Complete your first Adventure level.", icon: "✳", test: (p) => p.completedLevels.length >= 1, reward: "A new level to explore" },
  { id: "world-explorer", name: "World Explorer", detail: "Open the gates to Desert Kingdom.", icon: "◈", test: (p) => p.unlockedLevels.includes(3), reward: "Moon Glow skin" },
  { id: "golden-hunter", name: "Golden Hunter", detail: "Collect five golden apples.", icon: "✦", test: (p) => p.goldenApples >= 5, reward: "Golden Hour skin" },
  { id: "survival-expert", name: "Survival Expert", detail: "Stay alive in Survival for two minutes.", icon: "⚡", test: (p) => p.survivalBest >= 120, reward: "Ice Pop skin" },
  { id: "high-scorer", name: "High Scorer", detail: "Reach 20 points in a single run.", icon: "↗", test: (p) => p.highScore >= 20, reward: "Hot Shot skin" },
  { id: "challenge-accepted", name: "Challenge Accepted", detail: "Complete a Challenge run objective.", icon: "✓", test: (p) => p.challengeWins >= 1, reward: "Night Shift skin" },
  { id: "regular", name: "Regular Player", detail: "Play ten arcade runs.", icon: "▣", test: (p) => p.gamesPlayed >= 10, reward: "A place on the wall" },
];

function freshProfile() {
  return {
    name: "Player One", highScore: 0, gamesPlayed: 0, totalApples: 0,
    totalScore: 0, goldenApples: 0, completedLevels: [], unlockedLevels: [0],
    unlockedSkins: ["classic"], selectedSkin: "classic", achievements: [],
    survivalBest: 0, challengeWins: 0, bestByMode: {},
    settings: {
      sound: false, volume: 35, reducedMotion: false, difficulty: "normal", appearance: "day",
      touchControls: true, swipeControls: true, controlSize: 46, controlOpacity: 28,
      controlPositions: { up: { x: 82, y: 68 }, left: { x: 72, y: 80 }, right: { x: 92, y: 80 }, down: { x: 82, y: 92 } },
    },
    lastRun: { mode: "adventure", level: 0 },
  };
}

function readProfile() {
  const profile = freshProfile();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!saved || typeof saved !== "object") return profile;
    return {
      ...profile,
      ...saved,
      name: typeof saved.name === "string" && saved.name.trim() ? saved.name.slice(0, 18) : profile.name,
      completedLevels: Array.isArray(saved.completedLevels) ? saved.completedLevels.filter(Number.isInteger) : [],
      unlockedLevels: Array.isArray(saved.unlockedLevels) ? saved.unlockedLevels.filter(Number.isInteger) : [0],
      unlockedSkins: Array.isArray(saved.unlockedSkins) ? saved.unlockedSkins : ["classic"],
      achievements: Array.isArray(saved.achievements) ? saved.achievements : [],
      bestByMode: saved.bestByMode && typeof saved.bestByMode === "object" ? saved.bestByMode : {},
      settings: {
        ...profile.settings, ...(saved.settings || {}),
        controlPositions: { ...profile.settings.controlPositions, ...((saved.settings && saved.settings.controlPositions) || {}) },
      },
      lastRun: { ...profile.lastRun, ...(saved.lastRun || {}) },
    };
  } catch (error) {
    console.warn("Could not read the local Snake Arcade save.", error);
    return profile;
  }
}

let profile = readProfile();
let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let food = null;
let obstacles = [];
let score = 0;
let gamePhase = "idle";
let loopTimer = null;
let run = null;
let audioContext = null;
let toastTimer = null;
let runRecorded = false;
let lastTickAt = 0;

function saveProfile() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(profile));
    document.querySelector(".save-indicator").innerHTML = "<i></i> SAVED LOCALLY";
  } catch (error) {
    document.querySelector(".save-indicator").textContent = "SAVE UNAVAILABLE";
    console.warn("Could not save Snake Arcade progress in this browser.", error);
  }
}

function currentLevelIndex() {
  return Math.max(0, Math.min(14, Number(profile.lastRun.level) || 0));
}

function levelInfo(index) {
  const safeIndex = Math.max(0, Math.min(14, index));
  const world = Math.floor(safeIndex / 3);
  const localLevel = safeIndex % 3;
  return { index: safeIndex, world, localLevel, goal: 5 + localLevel + Math.floor(world / 2), speed: 1 + world * 0.06 + localLevel * 0.04 };
}

function getCurrentWorld() {
  return worlds[run ? run.world : 0];
}

function getSkin() {
  return skins.find((skin) => skin.id === profile.selectedSkin) || skins[0];
}

function isGamePageOpen() {
  return document.getElementById("page-game").classList.contains("active");
}

function persistAndRefresh() {
  saveProfile();
  renderProfileBits();
  if (document.getElementById("page-worlds").classList.contains("active")) renderWorlds();
  if (document.getElementById("page-achievements").classList.contains("active")) renderAchievements();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function playTone(frequency, duration = 0.08, waveform = "square") {
  if (!profile.settings.sound) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioContext = audioContext || new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(Math.max(0.001, profile.settings.volume / 100 * 0.045), audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Arcade sound is unavailable in this browser.", error);
  }
}

function navigate(page) {
  const target = document.getElementById(`page-${page}`);
  if (!target) return;
  document.body.classList.toggle("playing-game", page === "game");
  if (page !== "game") stopLoop();
  document.querySelectorAll(".page").forEach((section) => section.classList.toggle("active", section === target));
  document.querySelectorAll("[data-page]").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });
  document.getElementById("page-label").textContent = target.dataset.title || page.toUpperCase();
  document.querySelector(".mobile-more-menu")?.classList.remove("open");
  if (page === "home") renderHome();
  if (page === "play") renderPlay();
  if (page === "worlds") renderWorlds();
  if (page === "modes") renderModes();
  if (page === "customize") renderCustomize();
  if (page === "achievements") renderAchievements();
  if (page === "stats") renderStats();
  if (page === "settings") renderSettings();
  window.scrollTo({ top: 0, behavior: profile.settings.reducedMotion ? "instant" : "smooth" });
}

function renderProfileBits() {
  const name = profile.name.trim() || "Player One";
  const initial = name.trim().slice(0, 1).toUpperCase();
  document.getElementById("sidebar-name").textContent = name.toUpperCase();
  document.getElementById("sidebar-avatar").textContent = initial;
  document.getElementById("profile-name").textContent = name.toUpperCase();
  document.getElementById("profile-avatar").textContent = initial;
  document.getElementById("sound-toggle").checked = Boolean(profile.settings.sound);
  document.getElementById("motion-toggle").checked = Boolean(profile.settings.reducedMotion);
}

function renderHome() {
  renderProfileBits();
  applyAppearance();
  renderHomeModes();
  const continueButton = document.querySelector(".hero-actions [data-action='continue']");
  continueButton.hidden = profile.gamesPlayed === 0 && profile.completedLevels.length === 0;
  const container = document.getElementById("home-worlds");
  container.innerHTML = worlds.map((world, index) => {
    const unlocked = worldIsUnlocked(index);
    const completed = profile.completedLevels.filter((level) => Math.floor(level / 3) === index).length;
    return `<article class="world-card ${unlocked ? "" : "locked"}" style="--world-color:${world.tone}" data-world="${index}" ${unlocked ? 'role="button" tabindex="0"' : ""}>
      <div class="world-card-top"><span class="world-num">0${index + 1} / 05</span><span class="world-icon">${unlocked ? world.icon : "⌑"}</span></div>
      <h3>${world.name}</h3><p>${unlocked ? `${completed}/3 LEVELS CLEAR` : "LOCKED WORLD"}</p></article>`;
  }).join("");
  const completed = profile.completedLevels.length;
  const progress = Math.round(completed / 15 * 100);
  const nextLevel = levelInfo(profile.unlockedLevels.at(-1) || 0);
  document.getElementById("home-progress").innerHTML = `<div class="progress-body"><div><div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div><div class="progress-caption">${completed} of 15 levels cleared · ${progress}% complete</div></div><span class="progress-count">${String(completed).padStart(2, "0")}/15</span></div><div class="progress-caption progress-extra">NEXT UP&nbsp; ${worlds[nextLevel.world].name.toUpperCase()} · LEVEL ${String(nextLevel.localLevel + 1).padStart(2, "0")} <span>BEST SCORE&nbsp; ${String(profile.highScore).padStart(3, "0")}</span></div>`;
  const recent = profile.achievements.at(-1);
  const achievement = achievementDefs.find((item) => item.id === recent);
  document.getElementById("home-achievements").innerHTML = achievement
    ? `<div class="recent-achievement"><span class="achievement-icon">${achievement.icon}</span><div><b>${achievement.name}</b><small>${achievement.detail}</small></div></div>`
    : `<div class="recent-achievement"><span class="achievement-icon locked">✦</span><div><b>Your first achievement awaits</b><small>Play a run to start your collection.</small></div></div>`;
}

function renderHomeModes() {
  const container = document.getElementById("home-mode-grid");
  if (!container) return;
  const accents = { adventure: "#b8ef75", classic: "#79c8ff", time: "#c59cff", survival: "#ffb56e", challenge: "#ff83a5" };
  container.innerHTML = Object.entries(modeInfo).map(([id, mode]) => `<article class="world-mode-card" style="--mode-accent:${accents[id]}">
    <div class="world-mode-card-top"><span class="world-mode-symbol">${mode.symbol}</span><span class="world-mode-tag">${mode.tag}</span></div>
    <h3>${mode.title}</h3><p>${mode.description}</p>
    <button class="button mode-enter-button" data-mode="${id}">ENTER ${mode.title.toUpperCase()} <span>↗</span></button>
  </article>`).join("");
}

function applyAppearance() {
  const appearance = profile.settings.appearance === "night" ? "night" : "day";
  document.documentElement.dataset.appearance = appearance;
  const selector = document.getElementById("appearance-select");
  if (selector) selector.value = appearance;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = appearance === "night" ? "#101c2b" : "#18351f";
}

function renderPlay() {
  const modeSelect = document.getElementById("mode-select");
  const levelSelect = document.getElementById("level-select");
  modeSelect.value = profile.lastRun.mode;
  levelSelect.innerHTML = Array.from({ length: 15 }, (_, index) => {
    const item = levelInfo(index);
    const complete = profile.completedLevels.includes(index);
    const unlocked = profile.unlockedLevels.includes(index);
    const label = `${worlds[item.world].name} · Level ${String(item.localLevel + 1).padStart(2, "0")}${complete ? " ✓" : ""}`;
    return `<option value="${index}" ${unlocked ? "" : "disabled"}>${unlocked ? label : `🔒 ${label}`}</option>`;
  }).join("");
  const chosenLevel = profile.unlockedLevels.includes(currentLevelIndex()) ? currentLevelIndex() : profile.unlockedLevels.at(-1) || 0;
  levelSelect.value = String(chosenLevel);
  updateSelectedMode();
}

function updateSelectedMode() {
  const mode = document.getElementById("mode-select").value;
  const info = modeInfo[mode];
  const level = levelInfo(Number(document.getElementById("level-select").value) || 0);
  document.getElementById("selected-mode-card").innerHTML = `<h3>${info.symbol} &nbsp; ${info.title}</h3><p>${info.description}</p><div class="mode-meta">${info.objective}</div>`;
  document.getElementById("level-select").disabled = mode === "classic" || mode === "time" || mode === "survival";
  document.getElementById("game-tip").textContent = mode === "survival" ? "Every five apples, the pace gets a little faster." : "Plan your next turn before the corner.";
  if (!level) return;
}

function renderWorlds() {
  document.getElementById("world-list").innerHTML = worlds.map((world, worldIndex) => {
    const unlocked = worldIsUnlocked(worldIndex);
    const count = profile.completedLevels.filter((level) => Math.floor(level / 3) === worldIndex).length;
    const firstLevel = worldIndex * 3;
    const pips = [0, 1, 2].map((local) => {
      const index = firstLevel + local;
      const completed = profile.completedLevels.includes(index);
      const available = profile.unlockedLevels.includes(index);
      return `<button class="level-pip ${completed ? "complete" : available ? "available" : "locked"} ${index === currentLevelIndex() ? "current" : ""}" data-level="${index}" ${available ? "" : "disabled"} aria-label="${world.name}, level ${local + 1}${completed ? ", completed" : available ? ", available" : ", locked"}">${completed ? "✓" : available ? String(local + 1).padStart(2, "0") : "·"}</button>`;
    }).join("");
    return `<article class="world-row" style="--world-color:${world.tone}"><div class="world-art">${unlocked ? world.icon : "⌑"}</div><div class="world-details"><span class="eyebrow">${unlocked ? `WORLD ${String(worldIndex + 1).padStart(2, "0")}` : "LOCKED WORLD"}</span><h3>${world.name}</h3><p>${unlocked ? world.description : `Clear all three ${worldIndex === 0 ? "Green Valley" : worlds[worldIndex - 1].name} levels to unlock this world.`}</p><div class="level-pips">${pips}</div></div><div class="world-action"><small>${unlocked ? `${count} / 3 LEVELS CLEAR` : "🔒 COMPLETE THE PREVIOUS WORLD"}</small>${unlocked ? `<button class="button button-secondary" data-level="${firstLevel + Math.min(count, 2)}">SELECT WORLD ↗</button>` : ""}</div></article>`;
  }).join("");
}

function renderModes() {
  document.getElementById("mode-grid").innerHTML = Object.entries(modeInfo).map(([id, mode]) => `<article class="mode-card"><div class="mode-card-top"><span class="mode-symbol">${mode.symbol}</span><span class="mode-tag">${mode.tag}</span></div><h3>${mode.title}</h3><p>${mode.description}</p><button class="button button-secondary" data-mode="${id}">PLAY ${mode.title.toUpperCase()} <span>↗</span></button></article>`).join("");
}

function renderCustomize() {
  document.getElementById("skin-grid").innerHTML = skins.map((skin) => {
    const unlocked = profile.unlockedSkins.includes(skin.id);
    const selected = profile.selectedSkin === skin.id;
    return `<button class="skin-card ${selected ? "selected" : ""} ${unlocked ? "" : "locked"}" data-skin="${skin.id}" ${unlocked ? "" : "disabled"}><span class="skin-swatch" style="--skin-color:${skin.color}"><i></i><i></i><i></i></span><b>${skin.name}</b><small>${selected ? "EQUIPPED" : unlocked ? "TAP TO EQUIP" : `🔒 ${skin.requirement}`}</small></button>`;
  }).join("");
  updateSkinPreview();
}

function updateSkinPreview() {
  const skin = getSkin();
  document.getElementById("skin-preview").style.setProperty("--skin-color", skin.color);
  document.getElementById("skin-preview").innerHTML = "<i></i><i></i><i></i><i></i>";
  document.getElementById("skin-name").textContent = skin.name;
  document.getElementById("skin-equipped").textContent = "EQUIPPED · READY TO ROLL";
}

function renderAchievements() {
  const unlocked = achievementDefs.filter((item) => profile.achievements.includes(item.id)).length;
  document.getElementById("achievement-summary").innerHTML = `<span class="achievement-icon">✦</span><div><b>${unlocked} of ${achievementDefs.length} achievements unlocked</b><small>Every little victory adds up.</small></div><span class="achievement-progress">${Math.round(unlocked / achievementDefs.length * 100)}%</span>`;
  document.getElementById("achievement-grid").innerHTML = achievementDefs.map((item) => {
    const earned = profile.achievements.includes(item.id);
    return `<article class="achievement-card ${earned ? "" : "locked"}"><span class="achievement-icon ${earned ? "" : "locked"}">${earned ? item.icon : "?"}</span><div><h3>${item.name}</h3><p>${item.detail}</p><div class="reward">${earned ? `REWARD · ${item.reward}` : "LOCKED · KEEP PLAYING"}</div></div></article>`;
  }).join("");
}

function renderStats() {
  renderProfileBits();
  const stats = [
    ["BEST SCORE", profile.highScore], ["GAMES PLAYED", profile.gamesPlayed],
    ["APPLES EATEN", profile.totalApples], ["WORLDS OPEN", worlds.filter((_, index) => worldIsUnlocked(index)).length],
  ];
  document.getElementById("stats-grid").innerHTML = stats.map(([label, value]) => `<article class="stat-card"><span>${label}</span><b>${String(value).padStart(label === "BEST SCORE" ? 3 : 2, "0")}</b></article>`).join("");
  document.getElementById("stats-worlds").innerHTML = worlds.map((world, index) => {
    const count = profile.completedLevels.filter((level) => Math.floor(level / 3) === index).length;
    return `<div class="stat-world-row"><span style="color:${world.tone}">${world.icon}</span><span>${world.name}</span><div class="progress-track"><div class="progress-fill" style="width:${count / 3 * 100}%"></div></div><b>${count}/3</b></div>`;
  }).join("");
  const entries = Object.entries(profile.bestByMode).filter(([, value]) => Number(value) > 0).sort((a, b) => b[1] - a[1]);
  document.getElementById("best-scores").innerHTML = entries.length
    ? entries.map(([mode, value]) => `<div class="best-score-row"><span>${modeInfo[mode]?.title || mode}</span><b>${value}</b></div>`).join("")
    : '<p class="privacy-note">Your first high score is just around the corner.</p>';
}

function renderSettings() {
  renderProfileBits();
  applyAppearance();
  document.getElementById("volume-range").value = profile.settings.volume;
  document.getElementById("difficulty-select").value = profile.settings.difficulty;
  document.getElementById("touch-controls-toggle").checked = profile.settings.touchControls !== false;
  document.getElementById("swipe-controls-toggle").checked = profile.settings.swipeControls !== false;
  document.getElementById("control-size-range").value = profile.settings.controlSize || 46;
  document.getElementById("control-opacity-range").value = profile.settings.controlOpacity || 28;
  document.getElementById("control-size-value").textContent = `${profile.settings.controlSize || 46} px`;
  document.getElementById("control-opacity-value").textContent = `${profile.settings.controlOpacity || 28}%`;
  applyControlPreferences();
  renderControlPreview();
}

function applyControlPreferences() {
  const controls = document.getElementById("touch-controls");
  if (!controls) return;
  controls.hidden = profile.settings.touchControls === false;
  controls.style.setProperty("--control-size", `${profile.settings.controlSize || 46}px`);
  controls.style.setProperty("--control-opacity", String((profile.settings.controlOpacity ?? 28) / 100));
  const positions = profile.settings.controlPositions || {};
  controls.querySelectorAll("[data-direction]").forEach((button) => {
    const point = positions[button.dataset.direction] || { x: 82, y: 68 };
    button.style.left = `${point.x}%`;
    button.style.top = `${point.y}%`;
  });
}

function renderControlPreview() {
  const preview = document.getElementById("control-preview");
  if (!preview) return;
  const positions = profile.settings.controlPositions || {};
  preview.style.setProperty("--preview-control-size", `${profile.settings.controlSize || 46}px`);
  preview.style.setProperty("--preview-control-opacity", String((profile.settings.controlOpacity ?? 28) / 100));
  preview.querySelectorAll("[data-preview-direction]").forEach((button) => {
    const point = positions[button.dataset.previewDirection] || { x: 82, y: 68 };
    button.style.left = `${point.x}%`;
    button.style.top = `${point.y}%`;
  });
}

function worldIsUnlocked(worldIndex) {
  return worldIndex === 0 || worlds.slice(0, worldIndex).every((_, index) =>
    [index * 3, index * 3 + 1, index * 3 + 2].every((level) => profile.completedLevels.includes(level)));
}

function buildObstacles(levelIndex) {
  if (levelIndex === 0) return [];
  const world = Math.floor(levelIndex / 3);
  const local = levelIndex % 3;
  const pattern = (world + local) % 3;
  const cells = [];
  const offset = COLS > 20 ? Math.floor((COLS - 20) / 2) : 0;
  const add = (x, y) => {
    const worldX = x + offset;
    const worldY = y + offset;
    const center = Math.floor(COLS / 2);
    const inStartZone = worldX >= center - 2 && worldX <= center + 2 && worldY >= center - 2 && worldY <= center + 2;
    if (worldX >= 1 && worldX < COLS - 1 && worldY >= 1 && worldY < ROWS - 1 && !inStartZone) cells.push({ x: worldX, y: worldY });
  };
  if (levelIndex === 1) {
    for (let x = 2; x < 6; x++) { add(x, 4); add(19 - x, 15); }
    for (let y = 5; y < 8; y++) { add(2, y); add(17, 19 - y); }
  } else if (pattern === 0) {
    for (let y = 2; y < 18; y++) if (![5, 6, 13, 14].includes(y)) { add(5 + (world % 2), y); add(14 - (world % 2), y); }
  } else if (pattern === 1) {
    for (let x = 2; x < 8; x++) { add(x, 4); add(x, 15); }
    for (let x = 12; x < 18; x++) { add(x, 4); add(x, 15); }
    for (let y = 5; y < 8; y++) { add(3, y); add(16, 19 - y); }
    for (let y = 12; y < 15; y++) { add(3, y); add(16, y); }
  } else {
    const offset = world % 2;
    for (let x = 2; x < 8; x++) add(x, 5 + offset);
    for (let x = 12; x < 18; x++) add(x, 14 - offset);
    for (let y = 12; y < 18; y++) add(5 + offset, y);
    for (let y = 2; y < 8; y++) add(14 - offset, y);
    for (let x = 8; x < 12; x++) { add(x, 3); add(x, 16); }
  }
  add(2 + levelIndex, 1);
  return [...new Map(cells.map((cell) => [`${cell.x},${cell.y}`, cell])).values()];
}

function runSpeed() {
  const difficulty = { chill: 1.2, normal: 1, spicy: 0.84 }[profile.settings.difficulty] || 1;
  const levelSpeed = run.mode === "adventure" || run.mode === "challenge" ? run.levelSpeed : 1;
  let multiplier = modeInfo[run.mode].speed * levelSpeed * difficulty;
  if (run.effects.speed > 0) multiplier *= 1.45;
  if (run.effects.slow > 0) multiplier *= 0.68;
  if (run.mode === "survival") multiplier *= 1 + Math.floor(run.apples / 5) * 0.1;
  return Math.max(58, Math.round(1000 / (9 * multiplier)));
}

function startGame(options = {}) {
  stopLoop();
  const mode = options.mode || document.getElementById("mode-select").value || profile.lastRun.mode || "adventure";
  const requestedLevel = Number.isInteger(options.level) ? options.level : Number(document.getElementById("level-select").value);
  const level = Number.isInteger(requestedLevel) ? Math.max(0, Math.min(14, requestedLevel)) : currentLevelIndex();
  if ((mode === "adventure" || mode === "challenge") && !profile.unlockedLevels.includes(level)) {
    showToast("That level is still locked. Clear the one before it first.");
    return;
  }
  const info = levelInfo(level);
  COLS = mode === "adventure" ? ADVENTURE_WORLD_SIZE : 20;
  ROWS = mode === "adventure" ? ADVENTURE_WORLD_SIZE : 20;
  const startX = mode === "adventure" ? Math.floor(COLS / 2) : 4;
  const startY = mode === "adventure" ? Math.floor(ROWS / 2) : 10;
  run = {
    mode, level, world: mode === "classic" || mode === "time" || mode === "survival" ? 0 : info.world,
    goal: info.goal, levelSpeed: info.speed, apples: 0, collectibles: 0, timeLeft: mode === "time" ? 60 : mode === "challenge" ? 45 : null,
    elapsed: 0, startedAt: 0, effects: { speed: 0, slow: 0, shield: 0 },
  };
  if (mode === "classic" || mode === "time" || mode === "survival") run.world = 0;
  obstacles = mode === "adventure" || mode === "challenge" ? buildObstacles(level) : [];
  snake = [{ x: startX, y: startY }, { x: startX - 1, y: startY }, { x: startX - 2, y: startY }];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  gamePhase = "ready";
  document.querySelector(".canvas-frame")?.classList.toggle("is-adventure", mode === "adventure");
  document.querySelector(".board-wrap")?.classList.toggle("is-adventure", mode === "adventure");
  document.querySelector(".game-layout")?.classList.toggle("is-adventure", mode === "adventure");
  runRecorded = false;
  food = spawnFood();
  profile.lastRun = { mode, level };
  saveProfile();
  navigate("game");
  updateGameHUD();
  setOverlay("READY WHEN YOU ARE", "Let’s play.", modeInfo[mode].objective, "START RUN", "overlay-start");
  document.getElementById("pause-button").disabled = false;
  document.getElementById("pause-button").innerHTML = "Ⅱ &nbsp; PAUSE";
  document.getElementById("mobile-pause-button").disabled = false;
  document.getElementById("mobile-pause-button").setAttribute("aria-label", "Pause game");
  document.getElementById("overlay-secondary-actions").classList.remove("visible");
  drawGame();
}

function startLoop() {
  stopLoop();
  run.startedAt = Date.now();
  lastTickAt = run.startedAt;
  gamePhase = "running";
  document.getElementById("game-overlay").classList.add("hidden");
  loopTimer = window.setInterval(tick, runSpeed());
  updateGameHUD();
}

function stopLoop() {
  if (loopTimer !== null) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
}

function togglePause() {
  if (gamePhase === "running") {
    stopLoop();
    gamePhase = "paused";
    setOverlay("RUN PAUSED", "Take your time.", "Your snake is waiting right where you left it.", "RESUME RUN", "overlay-start");
    document.getElementById("pause-button").innerHTML = "▶ &nbsp; RESUME";
    document.getElementById("mobile-pause-button").setAttribute("aria-label", "Resume game");
    document.getElementById("overlay-secondary-actions").classList.add("visible");
  } else if (gamePhase === "paused") {
    startLoop();
    document.getElementById("pause-button").innerHTML = "Ⅱ &nbsp; PAUSE";
    document.getElementById("mobile-pause-button").setAttribute("aria-label", "Pause game");
    document.getElementById("overlay-secondary-actions").classList.remove("visible");
  }
}

function requestDirection(direction) {
  if (!run || !isGamePageOpen()) return;
  if (gamePhase === "ready") startLoop();
  else if (gamePhase === "dead" || gamePhase === "complete") {
    const { mode, level } = run;
    startGame({ mode, level });
    startLoop();
  }
  if (gamePhase !== "running" && gamePhase !== "paused") return;
  const vectors = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  const candidate = vectors[direction];
  if (!candidate) return;
  if (candidate.x + dir.x === 0 && candidate.y + dir.y === 0) return;
  if (candidate.x + nextDir.x === 0 && candidate.y + nextDir.y === 0) return;
  nextDir = candidate;
}

function tick() {
  if (gamePhase !== "running" || !run) return;
  const now = Date.now();
  const elapsedSeconds = Math.max(0, (now - lastTickAt) / 1000);
  lastTickAt = now;
  run.elapsed += elapsedSeconds;
  if (run.timeLeft !== null) {
    run.timeLeft = Math.max(0, run.timeLeft - elapsedSeconds);
    if (run.timeLeft <= 0) {
      finishRun("time");
      return;
    }
  }
  dir = nextDir;
  let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  const wraps = run.mode === "classic" || run.mode === "time" || run.mode === "survival";
  if (wraps) {
    head.x = (head.x + COLS) % COLS;
    head.y = (head.y + ROWS) % ROWS;
  }
  const growing = food && head.x === food.x && head.y === food.y;
  const hitsWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  const hitsObstacle = obstacles.some((obstacle) => obstacle.x === head.x && obstacle.y === head.y);
  const hitsSnake = snake.slice(0, growing ? snake.length : -1).some((segment) => segment.x === head.x && segment.y === head.y);
  if (hitsWall || hitsObstacle || hitsSnake) {
    if (run.effects.shield > 0) {
      run.effects.shield = 0;
      const resetX = run.mode === "adventure" ? Math.floor(COLS / 2) : 4;
      const resetY = run.mode === "adventure" ? Math.floor(ROWS / 2) : 10;
      snake = [{ x: resetX, y: resetY }, { x: resetX - 1, y: resetY }, { x: resetX - 2, y: resetY }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      showToast("Shield popped! You get one more chance.");
      playTone(440, 0.14, "sine");
    } else {
      finishRun("collision");
      return;
    }
  } else {
    snake.unshift(head);
    if (growing) collectFood();
    else snake.pop();
  }
  ["speed", "slow"].forEach((effect) => {
    if (run.effects[effect] > 0) run.effects[effect]--;
  });
  updateGameHUD();
  drawGame();
}

function spawnFood() {
  const occupied = new Set([...snake, ...obstacles].map(({ x, y }) => `${x},${y}`));
  const available = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) if (!occupied.has(`${x},${y}`)) available.push({ x, y });
  }
  if (!available.length) return null;
  const roll = Math.random();
  const types = roll < 0.68 ? "apple" : roll < 0.77 ? "golden" : roll < 0.84 ? "speed" : roll < 0.91 ? "slow" : roll < 0.97 ? "shield" : "bonus";
  return { ...available[Math.floor(Math.random() * available.length)], type: types };
}

function collectFood() {
  if (!food) return;
  const collected = food;
  run.collectibles++;
  if (collected.type === "apple" || collected.type === "golden") {
    run.apples++;
    profile.totalApples++;
  }
  let points = 1;
  if (collected.type === "golden") {
    points = 5;
    profile.goldenApples++;
    playTone(880, 0.13, "sine");
    showToast("Golden apple! +5 points");
  } else if (collected.type === "speed") {
    run.effects.speed = 35;
    points = 2;
    playTone(650);
    showToast("Speed boost! Hold on tight.");
    rescheduleLoop();
  } else if (collected.type === "slow") {
    run.effects.slow = 35;
    points = 2;
    playTone(420, 0.12, "sine");
    showToast("Slow motion. Breathe.");
    rescheduleLoop();
  } else if (collected.type === "shield") {
    run.effects.shield = 1;
    points = 2;
    playTone(720, 0.12, "sine");
    showToast("Shield acquired. One collision forgiven.");
  } else if (collected.type === "bonus") {
    points = 3;
    playTone(740, 0.11, "triangle");
    showToast("Bonus collectible! +3 points");
  } else {
    playTone(560, 0.07);
  }
  score += points;
  food = spawnFood();
  if (!food) {
    finishRun("full");
    return;
  }
  unlockAchievements();
  if ((run.mode === "adventure" || run.mode === "challenge") && run.apples >= run.goal) {
    finishRun("victory");
    return;
  }
}

function rescheduleLoop() {
  if (gamePhase !== "running") return;
  stopLoop();
  loopTimer = window.setInterval(tick, runSpeed());
}

function finishRun(reason) {
  stopLoop();
  gamePhase = reason === "victory" || reason === "full" ? "complete" : "dead";
  if (!runRecorded) {
    recordRun(reason);
    runRecorded = true;
  }
  const victory = gamePhase === "complete";
  if (victory) {
    playTone(760, 0.18, "triangle");
    setOverlay(reason === "full" ? "PERFECT RUN" : "LEVEL COMPLETE", reason === "full" ? "You filled the board." : "That’s one more in the books.", `You scored ${score} points and collected ${run.apples} apples.`, run.mode === "adventure" && run.level < 14 ? "NEXT LEVEL" : "PLAY AGAIN", run.mode === "adventure" && run.level < 14 ? "next-level" : "overlay-start");
  } else {
    playTone(190, 0.2, "sawtooth");
    const headline = reason === "time" ? "TIME’S UP" : "GAME OVER";
    setOverlay(reason === "time" ? "CLOCK RAN OUT" : "NICE RUN", headline, `Score ${score} · ${run.apples} apples collected. Fancy another?`, "PLAY AGAIN", "overlay-start");
  }
  document.getElementById("pause-button").disabled = true;
  document.getElementById("mobile-pause-button").disabled = true;
  document.getElementById("overlay-secondary-actions").classList.add("visible");
  updateGameHUD();
  persistAndRefresh();
}

function recordRun(reason) {
  profile.gamesPlayed++;
  profile.totalScore += score;
  profile.highScore = Math.max(profile.highScore, score);
  profile.bestByMode[run.mode] = Math.max(profile.bestByMode[run.mode] || 0, score);
  if (run.mode === "survival") profile.survivalBest = Math.max(profile.survivalBest, Math.floor(run.elapsed));
  if (run.mode === "challenge" && reason === "victory") profile.challengeWins++;
  if (run.mode === "adventure" && reason === "victory" && !profile.completedLevels.includes(run.level)) {
    profile.completedLevels.push(run.level);
    profile.completedLevels.sort((a, b) => a - b);
    if (run.level < 14 && !profile.unlockedLevels.includes(run.level + 1)) profile.unlockedLevels.push(run.level + 1);
    profile.lastRun = { mode: "adventure", level: Math.min(14, run.level + 1) };
    showToast(`Level cleared! ${worlds[Math.floor(run.level / 3)].name} progress saved.`);
  }
  unlockAchievements();
  saveProfile();
}

function unlockAchievements() {
  let updated = false;
  achievementDefs.forEach((achievement) => {
    if (!profile.achievements.includes(achievement.id) && achievement.test(profile)) {
      profile.achievements.push(achievement.id);
      const skin = skins.find((item) => item.requirement === achievement.name);
      if (skin && !profile.unlockedSkins.includes(skin.id)) profile.unlockedSkins.push(skin.id);
      showToast(`Achievement unlocked: ${achievement.name}`);
      playTone(940, 0.12, "triangle");
      updated = true;
    }
  });
  if (updated) saveProfile();
}

function setOverlay(eyebrow, title, copy, button, action) {
  document.getElementById("overlay-eyebrow").textContent = eyebrow;
  document.getElementById("overlay-title").textContent = title;
  document.getElementById("overlay-copy").textContent = copy;
  const control = document.getElementById("overlay-button");
  control.innerHTML = `${button} <span>↗</span>`;
  control.dataset.action = action;
  document.getElementById("game-overlay").classList.remove("hidden");
  if (action !== "overlay-start") document.getElementById("overlay-secondary-actions").classList.add("visible");
}

function updateGameHUD() {
  if (!run) return;
  const mode = modeInfo[run.mode];
  document.getElementById("game-mode-label").textContent = mode.title.toUpperCase();
  document.getElementById("game-world-label").textContent = `${worlds[run.world].name.toUpperCase()} · LEVEL ${String(run.level % 3 + 1).padStart(2, "0")}`;
  document.getElementById("score-display").textContent = String(score).padStart(3, "0");
  document.getElementById("best-display").textContent = String(Math.max(profile.highScore, score)).padStart(3, "0");
  document.getElementById("objective-display").textContent = run.mode === "adventure" || run.mode === "challenge" ? `COLLECT ${run.goal} APPLES` : run.mode === "time" ? "SCORE BEFORE TIME RUNS OUT" : run.mode === "survival" ? "SURVIVE THE RAMPING SPEED" : "COLLECT · GROW · REPEAT";
  document.getElementById("run-title").textContent = worlds[run.world].name;
  document.getElementById("run-description").textContent = mode.description;
  document.getElementById("apples-display").textContent = run.mode === "adventure" || run.mode === "challenge" ? `${run.apples} / ${run.goal}` : String(run.apples);
  document.getElementById("level-display").textContent = String(run.level % 3 + 1).padStart(2, "0");
  document.getElementById("timer-row").hidden = run.timeLeft === null;
  if (run.timeLeft !== null) {
    const remaining = Math.ceil(run.timeLeft);
    document.getElementById("timer-display").textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  }
  const activePower = Object.entries(run.effects).find(([, duration]) => duration > 0);
  document.getElementById("power-display").textContent = activePower ? ({ speed: "SPEED", slow: "SLOW", shield: "SHIELD" })[activePower[0]] : "NONE";
  const pauseDisabled = gamePhase === "dead" || gamePhase === "complete" || gamePhase === "ready";
  document.getElementById("pause-button").disabled = pauseDisabled;
  document.getElementById("mobile-pause-button").disabled = pauseDisabled;
}

function chooseMode(mode) {
  if (!modeInfo[mode]) return;
  profile.lastRun.mode = mode;
  saveProfile();
  navigate("play");
  document.getElementById("mode-select").value = mode;
  updateSelectedMode();
}

function openNameDialog() {
  const dialog = document.getElementById("name-dialog");
  document.getElementById("name-input").value = profile.name;
  dialog.showModal();
  document.getElementById("name-input").focus();
}

document.addEventListener("click", (event) => {
  const pageLink = event.target.closest("[data-page]");
  if (pageLink) {
    event.preventDefault();
    navigate(pageLink.dataset.page);
    return;
  }
  const actionElement = event.target.closest("[data-action]");
  if (actionElement) {
    const action = actionElement.dataset.action;
    if (action === "explore-modes") document.getElementById("home-modes")?.scrollIntoView({ behavior: profile.settings.reducedMotion ? "instant" : "smooth", block: "start" });
    if (action === "quick-play") startGame({ mode: "adventure", level: currentLevelIndex() });
    if (action === "continue") startGame(profile.lastRun);
    if (action === "start-game") startGame();
    if (action === "overlay-start") {
      if (gamePhase === "dead" || gamePhase === "complete") {
        const { mode, level } = run;
        startGame({ mode, level });
        startLoop();
      } else if (gamePhase === "paused") {
        togglePause();
      } else {
        startLoop();
      }
    }
    if (action === "next-level") startGame({ mode: "adventure", level: Math.min(14, run.level + 1) });
    if (action === "pause-game") togglePause();
    if (action === "restart-game") startGame({ mode: run.mode, level: run.level });
    if (action === "exit-game") { stopLoop(); navigate("home"); }
    if (action === "edit-name") openNameDialog();
    if (action === "mobile-more") document.querySelector(".mobile-more-menu")?.classList.toggle("open");
    if (action === "reset-progress") {
      if (window.confirm("Reset all Snake Arcade progress saved in this browser? This cannot be undone.")) {
        stopLoop();
        profile = freshProfile();
        saveProfile();
        navigate("home");
        showToast("Your local arcade progress has been reset.");
      }
    }
    return;
  }
  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) {
    chooseMode(modeButton.dataset.mode);
    return;
  }
  const levelButton = event.target.closest("[data-level]");
  if (levelButton && !levelButton.disabled) {
    startGame({ mode: "adventure", level: Number(levelButton.dataset.level) });
    return;
  }
  const skinButton = event.target.closest("[data-skin]");
  if (skinButton && !skinButton.disabled) {
    profile.selectedSkin = skinButton.dataset.skin;
    saveProfile();
    renderCustomize();
    playTone(520);
  }
});

document.getElementById("mode-select").addEventListener("change", (event) => {
  profile.lastRun.mode = event.target.value;
  saveProfile();
  updateSelectedMode();
});
document.getElementById("level-select").addEventListener("change", (event) => {
  profile.lastRun.level = Number(event.target.value);
  saveProfile();
});
document.getElementById("appearance-select").addEventListener("change", (event) => {
  profile.settings.appearance = event.target.value === "night" ? "night" : "day";
  saveProfile();
  applyAppearance();
});
document.getElementById("sound-toggle").addEventListener("change", (event) => {
  profile.settings.sound = event.target.checked;
  saveProfile();
  if (event.target.checked) playTone(520);
});
document.getElementById("volume-range").addEventListener("input", (event) => {
  profile.settings.volume = Number(event.target.value);
  saveProfile();
});
document.getElementById("motion-toggle").addEventListener("change", (event) => {
  profile.settings.reducedMotion = event.target.checked;
  document.documentElement.classList.toggle("reduced-motion", event.target.checked);
  saveProfile();
});
document.getElementById("difficulty-select").addEventListener("change", (event) => {
  profile.settings.difficulty = event.target.value;
  saveProfile();
});
document.getElementById("touch-controls-toggle").addEventListener("change", (event) => {
  profile.settings.touchControls = event.target.checked;
  saveProfile(); applyControlPreferences();
});
document.getElementById("swipe-controls-toggle").addEventListener("change", (event) => {
  profile.settings.swipeControls = event.target.checked;
  saveProfile();
});
document.getElementById("control-size-range").addEventListener("input", (event) => {
  profile.settings.controlSize = Number(event.target.value);
  document.getElementById("control-size-value").textContent = `${profile.settings.controlSize} px`;
  saveProfile(); applyControlPreferences(); renderControlPreview();
});
document.getElementById("control-opacity-range").addEventListener("input", (event) => {
  profile.settings.controlOpacity = Number(event.target.value);
  document.getElementById("control-opacity-value").textContent = `${profile.settings.controlOpacity}%`;
  saveProfile(); applyControlPreferences(); renderControlPreview();
});
document.getElementById("reset-control-layout").addEventListener("click", () => {
  profile.settings.controlPositions = { up: { x: 82, y: 68 }, left: { x: 72, y: 80 }, right: { x: 92, y: 80 }, down: { x: 82, y: 92 } };
  saveProfile(); applyControlPreferences(); renderControlPreview();
});

let draggingPreviewButton = null;
const controlPreview = document.getElementById("control-preview");
controlPreview.addEventListener("pointerdown", (event) => {
  const button = event.target.closest("[data-preview-direction]");
  if (!button) return;
  draggingPreviewButton = button;
  button.setPointerCapture(event.pointerId);
  event.preventDefault();
});
controlPreview.addEventListener("pointermove", (event) => {
  if (!draggingPreviewButton) return;
  const bounds = controlPreview.getBoundingClientRect();
  const x = Math.max(8, Math.min(92, ((event.clientX - bounds.left) / bounds.width) * 100));
  const y = Math.max(12, Math.min(88, ((event.clientY - bounds.top) / bounds.height) * 100));
  const direction = draggingPreviewButton.dataset.previewDirection;
  profile.settings.controlPositions[direction] = { x: Math.round(x), y: Math.round(y) };
  draggingPreviewButton.style.left = `${x}%`;
  draggingPreviewButton.style.top = `${y}%`;
  applyControlPreferences();
});
controlPreview.addEventListener("pointerup", () => {
  if (!draggingPreviewButton) return;
  draggingPreviewButton = null; saveProfile();
});
controlPreview.addEventListener("pointercancel", () => { draggingPreviewButton = null; saveProfile(); });

document.getElementById("name-dialog").addEventListener("close", (event) => {
  if (event.target.returnValue !== "save") return;
  const name = document.getElementById("name-input").value.trim();
  if (!name) {
    showToast("Please choose a name with at least one character.");
    return;
  }
  profile.name = name.slice(0, 18);
  saveProfile();
  renderProfileBits();
  showToast(`Welcome to the arcade, ${profile.name}.`);
});
document.getElementById("name-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    document.getElementById("save-name").click();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (profile.settings.sound && event.target.closest("button")) playTone(260, 0.025, "sine");
});

document.getElementById("home-worlds").addEventListener("click", (event) => {
  const card = event.target.closest("[data-world]");
  if (!card || card.classList.contains("locked")) return;
  navigate("worlds");
});
document.getElementById("home-worlds").addEventListener("keydown", (event) => {
  const card = event.target.closest("[data-world]");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    navigate("worlds");
  }
});

document.querySelector(".mobile-more-menu")?.addEventListener("click", (event) => {
  if (event.target.closest("[data-page]")) document.querySelector(".mobile-more-menu").classList.remove("open");
});

renderProfileBits();
document.documentElement.classList.toggle("reduced-motion", profile.settings.reducedMotion);
saveProfile();
renderHome();
renderPlay();
renderCustomize();
renderSettings();
applyControlPreferences();
