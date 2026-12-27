const API_BASE = "https://pokeapi.co/api/v2";
const LIMIT = 24;

const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const searchInput = document.getElementById("search");

let allPokemon = [];

async function loadPokemon() {
  try {
    const listRes = await fetch(`${API_BASE}/pokemon?limit=${LIMIT}`);
    if (!listRes.ok) throw new Error(`List request failed (${listRes.status})`);
    const listData = await listRes.json();

    const details = await Promise.all(
      listData.results.map(async (item) => {
        const res = await fetch(item.url);
        if (!res.ok) throw new Error(`Detail failed for ${item.name}`);
        return res.json();
      })
    );

    allPokemon = details.map((p) => ({
      id: p.id,
      name: p.name,
      sprite: p.sprites.front_default,
      types: p.types.map((t) => t.type.name),
    }));

    statusEl.textContent = `Showing ${allPokemon.length} Pokémon`;
    render(allPokemon);
  } catch (err) {
    statusEl.textContent = `Could not load Pokémon: ${err.message}`;
  }
}

function render(items) {
  grid.innerHTML = "";

  if (items.length === 0) {
    grid.innerHTML = `<p class="status">No matching Pokémon found.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const p of items) {
    const card = document.createElement("article");
    card.className = "card";

    const badges = p.types
      .map((type) => `<span class="badge">${type}</span>`)
      .join("");

    card.innerHTML = `
      <div class="dex-id">#${String(p.id).padStart(3, "0")}</div>
      <img src="${p.sprite}" alt="${p.name}" loading="lazy" />
      <h2 class="name">${p.name}</h2>
      <div class="types">${badges}</div>
    `;

    fragment.appendChild(card);
  }

  grid.appendChild(fragment);
}

searchInput.addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) {
    render(allPokemon);
    return;
  }

  const filtered = allPokemon.filter(
    (p) => p.name.includes(q) || String(p.id) === q.replace(/^#/, "")
  );
  statusEl.textContent = `Matched ${filtered.length} of ${allPokemon.length}`;
  render(filtered);
});

loadPokemon();
