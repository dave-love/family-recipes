const statusEl = document.getElementById("status");
const articleEl = document.getElementById("recipe");
const notesEl = document.getElementById("notes");
const wakeBtn = document.getElementById("wake-toggle");
const id = new URLSearchParams(location.search).get("id");

let wakeLock = null;
let wantsWakeLock = false;

// ---------- Load and display the recipe ----------

async function init() {
  if (!id) {
    statusEl.textContent = "No recipe selected.";
    return;
  }

  try {
    const res = await fetch("recipes/recipes.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const recipes = await res.json();
    const r = recipes.find(x => x.id === id);

    if (!r) {
      statusEl.textContent = "Sorry, that recipe wasn't found.";
      return;
    }
    show(r);
  } catch (err) {
    statusEl.textContent = "Couldn't load this recipe. Please refresh.";
    console.error(err);
  }
}

function show(r) {
  document.title = `${r.title} · Family Recipes`;
  document.getElementById("title").textContent = r.title;
  document.getElementById("meta").textContent = `${r.time} · serves ${r.servings}`;

  notesEl.textContent = r.notes || "";
  notesEl.classList.toggle("hidden", !r.notes);

  fillList("ingredients", r.ingredients);
  fillList("steps", r.steps);

  statusEl.textContent = "";
  articleEl.classList.remove("hidden");
  window.scrollTo(0, 0);
}

function fillList(elId, items) {
  const el = document.getElementById(elId);
  el.innerHTML = "";
  items.forEach(text => {
    const li = document.createElement("li");
    li.textContent = text;
    el.appendChild(li);
  });
}

// ---------- Keep screen on (Wake Lock) ----------

function updateWakeButton(isActive) {
  if (!wakeBtn) return;
  wakeBtn.textContent = isActive ? "🔆 Screen will stay on" : "🔅 Keep screen on";
  wakeBtn.classList.toggle("active", isActive);
}

async function requestWakeLock() {
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => {
      wakeLock = null;               // allow re-acquiring later
      updateWakeButton(false);
    });
    updateWakeButton(true);
  } catch (err) {
    console.error("Wake Lock error:", err);
    updateWakeButton(false);
  }
}

function releaseWakeLock() {
  if (wakeLock) {
    wakeLock.release();
    wakeLock = null;
  }
  updateWakeButton(false);
}

if (wakeBtn) {
  if (!("wakeLock" in navigator)) {
    wakeBtn.textContent = "Screen lock not supported";
    wakeBtn.disabled = true;
  } else {
    wakeBtn.addEventListener("click", async () => {
      wantsWakeLock = !wantsWakeLock;
      if (wantsWakeLock) {
        await requestWakeLock();
      } else {
        releaseWakeLock();
      }
    });

    // Browsers release the lock when the app is in the background.
    // Re-acquire it when the user comes back, if they still want it on.
    document.addEventListener("visibilitychange", async () => {
      if (wantsWakeLock && document.visibilityState === "visible" && wakeLock === null) {
        await requestWakeLock();
      }
    });
  }
}

init();
