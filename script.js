(() => {
  const oceanVideo = document.getElementById("oceanVideo");
  const beachHero = document.getElementById("beachHero");
  const seaAudio = document.getElementById("seaAudio");
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = soundToggle ? soundToggle.querySelector(".sound-label") : null;

  let isPlayingWave = false;
  let userMuted = false;
  let pendingUnlockPlay = false;
  let wasTabHidden = false;
  let hasLeftHero = false;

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

  function setSoundButtonState(playing) {
    isPlayingWave = playing;
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", String(playing));
    if (soundLabel) {
      soundLabel.textContent = playing ? "Sound On" : userMuted ? "Sound Off" : "Wave Sound";
    }
  }

  async function playOneWave(forceFromUser = false) {
    if (!seaAudio) return;
    if (userMuted && !forceFromUser) return;

    try {
      seaAudio.pause();
      seaAudio.currentTime = 0;
      seaAudio.volume = 0.8;
      await seaAudio.play();
      pendingUnlockPlay = false;
      setSoundButtonState(true);
    } catch (err) {
      // Browser blocked autoplay before first user gesture; unlock on next tap/interaction
      pendingUnlockPlay = true;
      setSoundButtonState(false);
    }
  }

  function stopWave() {
    if (!seaAudio) return;
    seaAudio.pause();
    seaAudio.currentTime = 0;
    pendingUnlockPlay = false;
    setSoundButtonState(false);
  }

  function initWaveAudioLifecycle() {
    if (!seaAudio) return;

    // Reset button smoothly when the single wave finishes
    seaAudio.addEventListener("ended", () => {
      setSoundButtonState(false);
    });

    // Play once when arriving on the page
    playOneWave(false);

    // If browser blocked autoplay on load, play that single wave on first user tap/key
    const unlockEvents = ["pointerdown", "touchstart", "keydown"];
    const handleFirstGesture = (e) => {
      if (soundToggle && soundToggle.contains(e.target)) return;
      if (pendingUnlockPlay && !userMuted) {
        playOneWave(false);
      }
      unlockEvents.forEach((evt) => window.removeEventListener(evt, handleFirstGesture));
    };
    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstGesture, { passive: true })
    );

    // Replay one wave when returning to the tab or navigating back via browser history
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        wasTabHidden = true;
        stopWave();
      } else if (document.visibilityState === "visible" && wasTabHidden) {
        wasTabHidden = false;
        playOneWave(false);
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        playOneWave(false);
      }
    });

    // Replay one wave when scrolling/clicking "Back to Top" onto the cover section
    if (beachHero && "IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              hasLeftHero = true;
            } else if (hasLeftHero) {
              hasLeftHero = false;
              playOneWave(false);
            }
          });
        },
        { threshold: 0.45 }
      );
      heroObserver.observe(beachHero);
    }

    // Manual button: tap to play one wave (or mute/stop if currently playing)
    if (soundToggle) {
      soundToggle.addEventListener("click", () => {
        if (isPlayingWave) {
          userMuted = true;
          stopWave();
        } else {
          userMuted = false;
          playOneWave(true);
        }
      });
    }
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

  // Interactive Funny Kerala Map (Kannur -> Alappuzha -> Trivandrum)
  function initJourneyMap() {
    const pins = document.querySelectorAll(".map-pin");
    const cards = document.querySelectorAll(".stop-card");
    const traveler = document.getElementById("routeTraveler");
    const gpsStatus = document.getElementById("gpsStatus");
    const replayBtn = document.getElementById("replayRouteBtn");
    if (!pins.length || !cards.length) return;

    const stops = {
      kannur: {
        x: 120,
        y: 117,
        gps: "GPS: Schoolmates & homes in Kannur — where it all began.",
      },
      alappuzha: {
        x: 206,
        y: 313,
        gps: "GPS: Ernakulam college → Alappuzha to see the future doctor.",
      },
      trivandrum: {
        x: 259,
        y: 394,
        gps: "GPS: Technopark placement → Trivandrum to Alappuzha every chance he got.",
      },
    };

    let replayTimer = null;

    function selectStop(key) {
      const data = stops[key];
      if (!data) return;

      pins.forEach((pin) => pin.classList.toggle("is-active", pin.dataset.stop === key));
      cards.forEach((card) => card.classList.toggle("is-active", card.dataset.stop === key));

      if (traveler) {
        traveler.style.transform = `translate(${data.x}px, ${data.y}px)`;
      }
      if (gpsStatus) {
        gpsStatus.textContent = data.gps;
      }
    }

    pins.forEach((pin) => {
      pin.addEventListener("click", () => {
        if (replayTimer) clearInterval(replayTimer);
        selectStop(pin.dataset.stop);
      });
      pin.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (replayTimer) clearInterval(replayTimer);
          selectStop(pin.dataset.stop);
        }
      });
    });

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        if (replayTimer) clearInterval(replayTimer);
        selectStop(card.dataset.stop);
      });
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (replayTimer) clearInterval(replayTimer);
        const order = ["kannur", "alappuzha", "trivandrum", "alappuzha"];
        let idx = 0;
        selectStop(order[idx]);
        replayTimer = setInterval(() => {
          idx += 1;
          if (idx >= order.length) {
            clearInterval(replayTimer);
            replayTimer = null;
            return;
          }
          selectStop(order[idx]);
          if (idx === 3 && gpsStatus) {
            gpsStatus.textContent = "GPS: Weekend commute complete — back in Alappuzha to see her!";
          }
        }, 1250);
      });
    }
  }

  initBackgroundVideo();
  initWaveAudioLifecycle();
  initCountdown();
  initScrollReveal();
  initJourneyMap();
})();
