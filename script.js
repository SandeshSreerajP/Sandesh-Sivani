(() => {
  const oceanVideo = document.getElementById("oceanVideo");
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = soundToggle ? soundToggle.querySelector(".sound-label") : null;

  // Web Audio synthesized ocean surf state
  let audioCtx = null;
  let noiseGain = null;
  let noiseFilter = null;
  let soundEnabled = false;
  let surfRafId = null;
  const audioStartTime = performance.now();

  function initBackgroundVideo() {
    if (!oceanVideo) return;
    oceanVideo.muted = true;
    const playPromise = oceanVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay promise rejection if browser restricts background play
      });
    }
  }

  function setupSeaAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    const bufferSize = audioCtx.sampleRate * 4;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
      b6 = white * 0.115926;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 380;

    noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0;

    source.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    source.start();
  }

  function modulateSeaAudio() {
    if (!soundEnabled || !audioCtx || !noiseGain || !noiseFilter) {
      surfRafId = null;
      return;
    }

    const elapsed = (performance.now() - audioStartTime) / 1000;
    const swell1 = 0.5 + 0.5 * Math.sin((elapsed / 8.2) * Math.PI * 2);
    const swell2 = 0.5 + 0.5 * Math.sin((elapsed / 13.5) * Math.PI * 2 + 1.1);
    const intensity = 0.25 + swell1 * 0.52 + swell2 * 0.23;

    const now = audioCtx.currentTime;
    noiseGain.gain.setTargetAtTime(intensity * 0.26, now, 0.18);
    noiseFilter.frequency.setTargetAtTime(240 + intensity * 560, now, 0.2);

    surfRafId = requestAnimationFrame(modulateSeaAudio);
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", async () => {
      if (!audioCtx) setupSeaAudio();
      if (!audioCtx) return;

      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      soundEnabled = !soundEnabled;
      soundToggle.setAttribute("aria-pressed", String(soundEnabled));
      if (soundLabel) {
        soundLabel.textContent = soundEnabled ? "Sound On" : "Sound Off";
      }

      if (soundEnabled) {
        if (!surfRafId) {
          surfRafId = requestAnimationFrame(modulateSeaAudio);
        }
      } else {
        if (surfRafId) {
          cancelAnimationFrame(surfRafId);
          surfRafId = null;
        }
        if (noiseGain) {
          noiseGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.18);
        }
      }
    });
  }

  // Live Wedding Countdown to February 7, 2027
  function initCountdown() {
    const cdDays = document.getElementById("cdDays");
    const cdHours = document.getElementById("cdHours");
    const cdMinutes = document.getElementById("cdMinutes");
    const cdSeconds = document.getElementById("cdSeconds");
    if (!cdDays || !cdHours || !cdMinutes || !cdSeconds) return;

    const weddingTime = new Date(2027, 1, 7, 0, 0, 0).getTime();

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function update() {
      const diff = Math.max(0, weddingTime - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      cdDays.textContent = String(days);
      cdHours.textContent = pad(hours);
      cdMinutes.textContent = pad(minutes);
      cdSeconds.textContent = pad(seconds);
    }

    update();
    setInterval(update, 1000);
  }

  // Smooth scroll reveal for subsequent sections
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal-on-scroll");
    if (!revealEls.length) return;

    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  initBackgroundVideo();
  initCountdown();
  initScrollReveal();
})();
