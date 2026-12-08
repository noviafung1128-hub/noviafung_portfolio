(() => {
  const key = 'novias-world-music';
  const audio = new Audio('assets/portfolio-music.wav');
  audio.loop = true;
  audio.volume = 0.22;
  let enabled = true;

  function restore() {
    try {
      const state = JSON.parse(sessionStorage.getItem(key));
      if (state) {
        enabled = state.enabled;
        audio.currentTime = state.time;
      }
    } catch {}
  }
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify({ enabled, time: audio.currentTime }));
    } catch {}
  }
  function play() {
    if (Array.from(document.querySelectorAll('video')).some((video) => !video.paused)) return;
    audio.play().catch(() => syncControls());
  }

  const player = document.createElement('aside');
  player.className = 'portfolio-player';
  player.setAttribute('aria-label', 'Background music player');
  player.innerHTML = '<button type="button"><span aria-hidden="true">▶</span></button><div><label for="music-position">Background music</label><input id="music-position" aria-label="Music playback position" type="range" min="0" max="1" step="0.1" value="0" disabled></div>';
  document.body.append(player);
  const button = player.querySelector('button');
  const icon = player.querySelector('span');
  const position = player.querySelector('input');

  function syncControls() {
    icon.textContent = audio.paused ? '▶' : '❚❚';
    button.title = audio.paused ? 'Play background music' : 'Pause background music';
    button.setAttribute('aria-label', button.title);
    if (Number.isFinite(audio.duration)) {
      position.disabled = false;
      position.max = audio.duration;
      position.value = audio.currentTime;
    }
  }

  button.addEventListener('click', () => {
    enabled = audio.paused;
    if (enabled) play();
    else audio.pause();
    save();
  });
  position.addEventListener('input', () => {
    audio.currentTime = Number(position.value);
    save();
  });
  for (const event of ['play', 'pause', 'loadedmetadata', 'timeupdate']) {
    audio.addEventListener(event, syncControls);
  }
  for (const video of document.querySelectorAll('video')) {
    video.addEventListener('play', () => audio.pause());
    video.addEventListener('ended', () => {
      if (enabled) play();
    });
  }
  window.addEventListener('pagehide', () => {
    save();
    audio.pause();
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    restore();
    if (enabled) play();
    else audio.pause();
  });
  document.addEventListener('click', (event) => {
    if (enabled && audio.paused && !player.contains(event.target) && !event.target.closest('video')) play();
  });
  restore();
  syncControls();
  if (enabled) play();
})();
