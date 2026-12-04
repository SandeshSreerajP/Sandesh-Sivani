(() => {
  const oceanVideo = document.getElementById("oceanVideo");
  const seaAudio = document.getElementById("seaAudio");
  const soundToggle = document.getElementById("soundToggle");
  const soundLabel = soundToggle ? soundToggle.querySelector(".sound-label") : null;

  let soundEnabled = false;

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

  if (soundToggle && seaAudio) {
    soundToggle.addEventListener("click", async () => {
      if (!soundEnabled) {
        try {
          seaAudio.volume = 0.42;
          await seaAudio.play();
          soundEnabled = true;
        } catch (err) {
          console.warn("Ocean audio playback was blocked:", err);
          soundEnabled = false;
        }
      } else {
        seaAudio.pause();
        soundEnabled = false;
      }

      soundToggle.setAttribute("aria-pressed", String(soundEnabled));
      if (soundLabel) {
        soundLabel.textContent = soundEnabled ? "Sound On" : "Sound Off";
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
