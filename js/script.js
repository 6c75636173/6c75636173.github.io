const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Ouvrir le menu");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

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

/* Particules flottantes */
(() => {
  const c = document.getElementById("stars");
  if (!c) return;
  const x = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, mx = 0, my = 0, P = [];
  const size = () => {
    w = c.width = innerWidth; h = c.height = innerHeight;
    P = Array.from({ length: Math.min(160, Math.round(w * h / 9000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h, z: Math.random() * 0.9 + 0.1,
      v: Math.random() * 0.25 + 0.05, t: Math.random() * 6.28,
    }));
  };
  addEventListener("resize", size);
  addEventListener("mousemove", (e) => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; });
  const draw = () => {
    x.clearRect(0, 0, w, h);
    for (const p of P) {
      if (!still) { p.y -= p.v * p.z; p.x += Math.sin(p.t += 0.01) * 0.15; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; } }
      const a = 0.35 + 0.65 * Math.abs(Math.sin(p.t * 1.5));
      x.globalAlpha = a * p.z; x.fillStyle = "#fff"; x.shadowBlur = p.z * 8; x.shadowColor = "#fff";
      x.beginPath(); x.arc(p.x - mx * 40 * p.z, p.y - my * 40 * p.z, p.z * 1.8, 0, 6.28); x.fill();
    }
    if (!still) requestAnimationFrame(draw);
  };
  size(); draw();
})();
