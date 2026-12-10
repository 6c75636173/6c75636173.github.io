const gameMenu = document.querySelector(".game-menu");
if (gameMenu) {
  const menuItems = Array.from(gameMenu.querySelectorAll(".game-menu-item"));
  const selectMenuItem = (selectedItem) => {
    menuItems.forEach((item) => item.classList.toggle("is-selected", item === selectedItem));
  };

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
    menuItems[nextIndex].focus();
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
