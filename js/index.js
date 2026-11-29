const listEl = document.getElementById("list");
const searchEl = document.getElementById("search");
const statusEl = document.getElementById("status");
let recipes = [];

async function init() {
  try {
    const res = await fetch("recipes/recipes.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    recipes = await res.json();
    recipes.sort((a, b) => a.title.localeCompare(b.title));
    renderList(recipes);
  } catch (err) {
    statusEl.textContent = "Couldn't load recipes. Please refresh the page.";
    console.error(err);
  }
}

function renderList(items) {
  listEl.innerHTML = "";
  statusEl.textContent = items.length === 0 ? "No recipes match your search." : "";

  items.forEach(r => {
    const card = document.createElement("a");
    card.className = "card";
    card.href = `recipe.html?id=${encodeURIComponent(r.id)}`;

    const title = document.createElement("h2");
    title.textContent = r.title;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = `${r.time} · serves ${r.servings}`;

    card.append(title, meta);
    listEl.appendChild(card);
  });
}

searchEl.addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase();
  renderList(recipes.filter(r =>
    r.title.toLowerCase().includes(q) ||
    (r.tags || []).some(t => t.toLowerCase().includes(q))
  ));
});

init();
