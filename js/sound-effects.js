const soundEffectFiles = {
  navFocus: "wd2_nav_focus.wav",
  navTick: "wd2_nav_tick.wav",
  selectExec: "wd2_select_exec.wav",
  backAbort: "wd2_back_abort.wav",
  tabSwipe: "wd2_tab_swipe.wav",
  dedsecApp: "wd2_dedsec_app.wav",
  ctosIntrusion: "wd2_ctos_intrusion.wav",
  nethackScan: "wd2_nethack_scan.wav",
  profilerLock: "wd2_profiler_lock.wav",
  researchUnlock: "wd2_research_unlock.wav",
  waypointPing: "wd2_waypoint_ping.wav"
};

const soundToggles = Array.from(document.querySelectorAll("[data-sound-toggle]"));
const audioPlayers = new Map();
const soundPreferenceKey = "portfolio-sound-effects";
const getSoundPreference = () => {
  try {
    return window.sessionStorage.getItem(soundPreferenceKey) === "true";
  } catch (error) {
    if (error instanceof DOMException && error.name === "SecurityError") {
      console.warn("Le stockage de session est indisponible ; les sons restent désactivés au chargement.");
      return false;
    }
    throw error;
  }
};
let soundEnabled = getSoundPreference();
let keyboardMenuMove = false;

const updateSoundToggles = () => {
  soundToggles.forEach((button) => {
    button.textContent = soundEnabled ? "SON : ON" : "SON : OFF";
    button.setAttribute("aria-label", soundEnabled ? "Désactiver les effets sonores" : "Activer les effets sonores");
    button.setAttribute("aria-pressed", String(soundEnabled));
  });
};

const playSound = (name) => {
  const file = soundEffectFiles[name];
  if (!soundEnabled || !file) return;

  let player = audioPlayers.get(name);
  if (!player) {
    player = new Audio(`assets/SOUND_EFFECT/${file}`);
    player.preload = "none";
    player.volume = 0.35;
    audioPlayers.set(name, player);
  }

  if (!player.paused) player.pause();
  if (player.readyState > 0) player.currentTime = 0;
  const playback = player.play();
  if (playback) {
    playback.catch((error) => {
      if (error.name !== "AbortError") {
        console.error(`Impossible de lire l'effet sonore "${name}".`, error);
      }
    });
  }
};

const preloadSound = (name) => {
  const file = soundEffectFiles[name];
  if (!soundEnabled || !file) return;

  let player = audioPlayers.get(name);
  if (!player) {
    player = new Audio(`assets/SOUND_EFFECT/${file}`);
    audioPlayers.set(name, player);
  }
  player.preload = "auto";
  player.load();
};

const soundTargetFor = (target) => {
  if (!(target instanceof Element)) return null;
  return target.closest("[data-sound-focus], .game-menu-item");
};

soundToggles.forEach((button) => {
  button.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    try {
      window.sessionStorage.setItem(soundPreferenceKey, String(soundEnabled));
    } catch (error) {
      if (error instanceof DOMException && error.name === "SecurityError") {
        console.warn("Le choix des effets sonores ne peut pas être mémorisé dans cette session.");
      } else {
        throw error;
      }
    }
    updateSoundToggles();
    if (soundEnabled) {
      playSound("dedsecApp");
    } else {
      audioPlayers.forEach((player) => player.pause());
    }
  });
});

document.addEventListener("pointerover", (event) => {
  const target = soundTargetFor(event.target);
  if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return;
  playSound(target.dataset.soundFocus || "navFocus");
  preloadSound(target.dataset.soundSelect);
});

document.addEventListener("focusin", (event) => {
  const target = soundTargetFor(event.target);
  if (!target) return;
  if (target.matches(".game-menu-item") && keyboardMenuMove) {
    keyboardMenuMove = false;
    preloadSound(target.dataset.soundSelect);
    return;
  }
  playSound(target.dataset.soundFocus || "navFocus");
  preloadSound(target.dataset.soundSelect);
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const selection = event.target.closest("[data-sound-select]");
  if (selection && soundEnabled) {
    const soundName = selection.dataset.soundSelect;
    if (
      selection instanceof HTMLAnchorElement
      && selection.target !== "_blank"
      && event.button === 0
      && !event.metaKey
      && !event.ctrlKey
      && !event.shiftKey
      && !event.altKey
    ) {
      event.preventDefault();
      playSound(soundName);
      window.setTimeout(() => window.location.assign(selection.href), 220);
      return;
    }
    playSound(soundName);
    return;
  }

  const target = event.target.closest("[data-sound]");
  if (target) playSound(target.dataset.sound);
});

document.addEventListener("sound-effect", (event) => {
  if (event.detail === "navTick") keyboardMenuMove = true;
  playSound(event.detail);
});

updateSoundToggles();
