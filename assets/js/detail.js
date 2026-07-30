// Rend pages/detail.html à partir de assets/data/monsters.json et du
// paramètre ?id= de l'URL. Un seul template pour tous les monsters au lieu
// d'un fichier HTML dupliqué par saveur.

const IMG_BASE = "../assets/img/monsterg/";

async function renderDetail() {
  const root = document.getElementById("detail-root");
  const params = new URLSearchParams(location.search);
  const id = params.get("id");

  let monsters;
  try {
    const res = await fetch("../assets/data/monsters.json");
    monsters = await res.json();
  } catch {
    root.innerHTML = errorMarkup();
    return;
  }

  const index = monsters.findIndex((m) => m.slug === id);
  if (index === -1) {
    root.innerHTML = errorMarkup();
    return;
  }

  const monster = monsters[index];
  const prev = monsters[(index - 1 + monsters.length) % monsters.length];
  const next = monsters[(index + 1) % monsters.length];

  document.title = `${monster.name} — Mes Monster`;

  root.innerHTML = `
    <a class="back-link" href="collection.html">&#9664; Retour à la collection</a>
    <article class="detail-split">
      <figure class="detail-figure">
        ${pictureMarkup(monster)}
      </figure>
      <div class="detail-body">
        <span class="eyebrow">${monster.category === "bouteille" ? "Bouteille" : "Cannette"}${monster.secret ? " · Secret" : ""}</span>
        <h1>${escapeHtml(monster.name)}</h1>
        ${monster.description.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
    </article>
    <nav class="detail-pager" aria-label="Navigation entre monsters">
      <a class="pager-link prev" href="detail.html?id=${prev.slug}">
        <span class="dir">&#9664; Précédent</span>${escapeHtml(prev.name)}
      </a>
      <a class="pager-link next" href="detail.html?id=${next.slug}">
        <span class="dir">Suivant &#9654;</span>${escapeHtml(next.name)}
      </a>
    </nav>
  `;

  document.dispatchEvent(new CustomEvent("detail:rendered"));
}

function pictureMarkup(monster) {
  return `
    <picture>
      <source srcset="${IMG_BASE}${monster.image}.webp" type="image/webp">
      <img src="${IMG_BASE}${monster.image}.png" alt="${escapeHtml(monster.alt)}" loading="eager" decoding="async">
    </picture>
  `;
}

function errorMarkup() {
  return `
    <a class="back-link" href="collection.html">&#9664; Retour à la collection</a>
    <div class="empty-block">
      <div class="glyph">?</div>
      <h2>Monster introuvable</h2>
      <p>Cette page n'existe pas ou plus. Retourne à la collection pour choisir une autre saveur.</p>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", renderDetail);
