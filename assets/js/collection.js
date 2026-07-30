// Construit la grille de la collection à partir de assets/data/monsters.json
// (même source que pages/detail.html) et gère le filtre Toutes/Cannette/Bouteille.

const IMG_BASE = "../assets/img/monsterg/";
const CATEGORY_LABEL = { cannette: "Cannette", bouteille: "Bouteille" };

async function renderCollection() {
  const grid = document.getElementById("collection-grid");
  const countEl = document.getElementById("filter-count");
  const chips = document.querySelectorAll(".filter-chip");
  if (!grid) return;

  let monsters;
  try {
    const res = await fetch("../assets/data/monsters.json");
    monsters = await res.json();
  } catch {
    grid.innerHTML = `<p class="hero-lede">Impossible de charger la collection pour le moment.</p>`;
    return;
  }

  grid.innerHTML = monsters.map(tileMarkup).join("");
  const tiles = [...grid.querySelectorAll(".monster-tile")];

  function applyFilter(category) {
    let visible = 0;
    tiles.forEach((tile) => {
      const match = category === "all" || tile.dataset.category === category;
      tile.classList.toggle("is-hidden", !match);
      if (match) visible++;
    });
    if (countEl) countEl.textContent = `${visible} monster${visible > 1 ? "s" : ""}`;
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", "true");
      applyFilter(chip.dataset.filter);
    });
  });

  applyFilter("all");
  document.dispatchEvent(new CustomEvent("collection:rendered"));
}

function tileMarkup(monster) {
  return `
    <a class="monster-tile${monster.secret ? " secret" : ""}" href="detail.html?id=${monster.slug}" data-category="${monster.category}">
      <span class="tile-tag">${monster.secret ? "Secret" : CATEGORY_LABEL[monster.category]}</span>
      <span class="tile-frame">
        <picture>
          <source srcset="${IMG_BASE}${monster.image}.webp" type="image/webp">
          <img src="${IMG_BASE}${monster.image}.png" alt="${escapeHtml(monster.alt)}" loading="lazy" decoding="async">
        </picture>
      </span>
      <span class="tile-label">${monster.secret ? "???" : escapeHtml(monster.name)}</span>
    </a>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", renderCollection);
