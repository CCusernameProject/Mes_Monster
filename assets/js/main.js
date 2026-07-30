// Interactions communes à toutes les pages : lien de nav actif dans le rail,
// année du footer, petite animation "reveal" au scroll pour le contenu statique.

document.addEventListener("DOMContentLoaded", () => {
  markActiveLink();
  setupFooterYear();
  setupReveal();
});

function markActiveLink() {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".rail-nav a[href]").forEach((link) => {
    const target = link.getAttribute("href").split("/").pop();
    if (target === current) link.setAttribute("aria-current", "page");
  });
}

function setupFooterYear() {
  const el = document.querySelector("[data-year]");
  if (el) el.textContent = new Date().getFullYear();
}

function setupReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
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
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}
