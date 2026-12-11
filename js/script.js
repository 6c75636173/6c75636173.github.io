const gameMenu = document.querySelector(".game-menu");

function selectMenuItem(selectedItem) {
  if (!gameMenu) return;
  gameMenu.querySelectorAll(".game-menu-item").forEach((item) => {
    item.classList.toggle("is-selected", item === selectedItem);
  });
}

if (gameMenu) {
  const menuItems = Array.from(gameMenu.querySelectorAll(".game-menu-item"));
  menuItems.forEach((item) => {
    item.addEventListener("focus", () => selectMenuItem(item));
    item.addEventListener("pointerenter", () => selectMenuItem(item));
  });

  gameMenu.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const currentIndex = menuItems.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (currentIndex + direction + menuItems.length) % menuItems.length;
    document.dispatchEvent(new CustomEvent("sound-effect", { detail: "navTick" }));
    menuItems[nextIndex].focus();
  });
}

const tileCarousel = document.querySelector(".tile-carousel");
if (tileCarousel) {
  const slides = Array.from(tileCarousel.querySelectorAll("[data-carousel-slide]"));
  const counter = tileCarousel.querySelector(".tile-carousel-count");
  const artwork = document.querySelector(".menu-artwork img");
  const toggleButton = tileCarousel.querySelector("[data-carousel-toggle]");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = slides.findIndex((slide) => !slide.hidden);
  let autoplayTimer = null;
  let manuallyPaused = motionPreference.matches;
  let motionOverride = false;
  let pointerPaused = false;
  let focusPaused = false;

  const showSlide = (index, announce = false) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeIndex;
    });
    tileCarousel.querySelector(".tile-slides").setAttribute("aria-live", announce ? "polite" : "off");
    if (artwork && slides[activeIndex].dataset.artwork) {
      artwork.src = slides[activeIndex].dataset.artwork;
      artwork.style.setProperty("--artwork-zoom", slides[activeIndex].dataset.artworkZoom || "1.35");
    }
    if (counter) {
      counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
  };

  const updateAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = null;
    if (manuallyPaused || pointerPaused || focusPaused || document.hidden || (motionPreference.matches && !motionOverride)) return;
    autoplayTimer = window.setInterval(() => showSlide(activeIndex + 1), 4000);
  };

  const updateToggleButton = () => {
    if (!toggleButton) return;
    toggleButton.textContent = manuallyPaused ? "▶" : "Ⅱ";
    toggleButton.setAttribute("aria-label", manuallyPaused ? "Reprendre le défilement" : "Mettre en pause le défilement");
    toggleButton.setAttribute("aria-pressed", String(manuallyPaused));
  };

  if (activeIndex >= 0) showSlide(activeIndex);

  tileCarousel.querySelectorAll("[data-slide-step]").forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(activeIndex + Number(button.dataset.slideStep), true);
    });
  });

  if (toggleButton) {
    toggleButton.addEventListener("click", () => {
      manuallyPaused = !manuallyPaused;
      if (!manuallyPaused) {
        motionOverride = true;
        pointerPaused = false;
        focusPaused = false;
      }
      updateToggleButton();
      updateAutoplay();
    });
  }

  tileCarousel.addEventListener("pointerenter", () => {
    pointerPaused = true;
    updateAutoplay();
  });
  tileCarousel.addEventListener("pointerleave", () => {
    pointerPaused = false;
    updateAutoplay();
  });
  tileCarousel.addEventListener("focusin", () => {
    focusPaused = true;
    updateAutoplay();
  });
  tileCarousel.addEventListener("focusout", (event) => {
    if (tileCarousel.contains(event.relatedTarget)) return;
    focusPaused = false;
    updateAutoplay();
  });
  document.addEventListener("visibilitychange", updateAutoplay);
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) {
      manuallyPaused = true;
      motionOverride = false;
      updateToggleButton();
    }
    updateAutoplay();
  });

  tileCarousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    document.dispatchEvent(new CustomEvent("sound-effect", { detail: "tabSwipe" }));
    showSlide(activeIndex + (event.key === "ArrowRight" ? 1 : -1), true);
  });

  updateToggleButton();
  updateAutoplay();
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const heroVideo = document.querySelector(".hero-video");
if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.pause();
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
