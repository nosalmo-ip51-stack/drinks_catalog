const DB_NAME = "DrinksCatalogDB";
const DB_VERSION = 1;
const STORE_NAME = "cocktails";
const STORAGE_KEY = "drinksCatalogItems";

const catalogDrinks = [
  {
    id: 1,
    name: "Латте Макіато",
    type: "Гарячі напої",
    timeMinutes: 15,
    alcohol: false,
    ingredients: "Еспресо (60 мл), гаряче молоко (180 мл), молочна піна",
    instructions:
      "Збийте молоко в щільну піну, перелийте у склянку та тонкою цівкою влийте свіжозварений еспресо.",
    image: "assets/img/latte.jpg",
  },
  {
    id: 2,
    name: "Мохіто класичний",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: true,
    ingredients:
      "Білий ром (50 мл), свіжа м’ята (10 листочків), лайм (1/2 шт.), тростинний цукор (2 ч. л.), содова, лід",
    instructions:
      "Легко розімніть м’яту з лаймом і цукром, заповніть склянку льодом, додайте ром і долийте содову.",
    image: "assets/img/mojito.jpg",
  },
  {
    id: 3,
    name: "Експрес-чай з м'ятою",
    type: "Гарячі напої",
    timeMinutes: 5,
    alcohol: false,
    ingredients:
      "Зелений листовий чай (1.5 ч. л.), свіжа м’ята, лимон (2 скибки), мед (1 ч. л.)",
    instructions:
      "Залийте чай та м’яту гарячою водою (85 °C), настоюйте 5 хвилин, додайте лимон і мед.",
    image: "assets/img/tea.jpg",
  },
  {
    id: 4,
    name: "Маргарита",
    type: "Коктейлі",
    timeMinutes: 7,
    alcohol: true,
    ingredients:
      "Срібляста текіла (50 мл), апельсиновий лікер (25 мл), сік лайма (25 мл), сіль для краю келиха, лід",
    instructions:
      "Натріть край келиха лаймом та занурте в сіль. Збовтайте інгредієнти з льодом у шейкері й процідіть.",
    image: "assets/img/margarita.jpg",
  },
  {
    id: 5,
    name: "Безалкогольний Мохіто",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: false,
    ingredients:
      "Свіжа м’ята, лайм, цукровий сироп або цукор, лимонний лимонад або содова, лід",
    instructions:
      "Подрібніть лайм і м’яту з цукром, додайте лід та влийте охолоджену содову чи лимонад.",
    image: "assets/img/virgin_mojito.jpg",
  },
  {
    id: 6,
    name: "Глінтвейн",
    type: "Гарячі напої",
    timeMinutes: 20,
    alcohol: true,
    ingredients:
      "Червоне сухе вино (750 мл), апельсин (1 шт.), паличка кориці, гвоздика (3 бутони), мед (2 ст. л.)",
    instructions:
      "Змішайте вино зі спеціями та кружальцями апельсина, прогрійте на повільному вогні 15–20 хв без кипіння, додайте мед.",
    image: "assets/img/glintwein.jpg",
  },
];

async function fetchCocktails(searchQuery = "") {
  const encoded = encodeURIComponent(searchQuery.trim());
  const url = encoded ? `/api/cocktails?search=${encoded}` : "/api/cocktails";

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Помилка завантаження рецептів з локального сервера:", error);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return catalogDrinks;
    return catalogDrinks.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.ingredients && d.ingredients.toLowerCase().includes(q)) ||
        (d.type && d.type.toLowerCase().includes(q)),
    );
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function saveLocalSavedDrinks(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error("Помилка запису в localStorage:", error);
  }
}

function loadLocalSavedDrinks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Пошкоджені дані в localStorage:", error);
    return [];
  }
}

function openDrinksDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB недоступна"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveCocktailToDB(drink) {
  const db = await openDrinksDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(drink);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getSavedCocktailsFromDB() {
  try {
    const db = await openDrinksDB();
    const items = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    saveLocalSavedDrinks(items);
    return items;
  } catch (error) {
    console.warn("Використовується резервне читання з localStorage:", error);
    return loadLocalSavedDrinks();
  }
}

async function removeCocktailFromDB(id) {
  const db = await openDrinksDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(Number(id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function renderDrinksList(drinks, options = {}) {
  const { showSaveBtn = true, showRemoveBtn = false } = options;

  if (!Array.isArray(drinks) || drinks.length === 0) {
    return "<p>Рецептів за цим розділом поки немає.</p>";
  }

  return `
        <div class="cards">
            ${drinks
              .map(
                (drink) => `
                <article class="recipe-card" style="border: 1px solid ${drink.alcohol ? "#ffcccc" : "#ccffcc"};">
                    <div class="card-image">
                        <span class="badge ${drink.type === "Коктейлі" ? "badge-cocktail" : "badge-hot"}">${escapeHtml(drink.type || "Напій")}</span>
                        <img src="${escapeHtml(drink.image || "assets/img/latte.jpg")}" alt="${escapeHtml(drink.name)}" style="width:100%; height:200px; object-fit:cover; border-radius:8px 8px 0 0;" />
                    </div>
                    <div class="card-content" style="padding:15px;">
                        <h3 style="margin-top:0; margin-bottom:8px; color:#333;">${escapeHtml(drink.name)}</h3>
                        <p style="margin:4px 0; color:#666;">🕒 Час: <strong>${Number(drink.timeMinutes) || 10} хв.</strong></p>
                        <p style="margin:4px 0; color:#666;">🍸 Статус: <strong>${drink.alcohol ? "Містить алкоголь" : "Безалкогольний"}</strong></p>
                        <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px;">
                            <a href="/cocktails/${drink.id}" data-link style="padding:6px 12px; background:#8B0000; color:#fff; text-decoration:none; border-radius:4px; font-size:14px;">Деталі рецепта</a>
                            ${showSaveBtn ? `<button type="button" data-save-id="${drink.id}" style="padding:6px 12px; cursor:pointer;">Зберегти рецепт</button>` : ""}
                            ${showRemoveBtn ? `<button type="button" data-remove-id="${drink.id}" style="padding:6px 12px; cursor:pointer; background:#b71c1c; color:#fff; border:none; border-radius:4px;">Видалити</button>` : ""}
                        </div>
                    </div>
                </article>
            `,
              )
              .join("")}
        </div>
    `;
}

function renderDrinkDetailCard(drink) {
  return `
        <article class="recipe-card" style="max-width: 680px; border: 1px solid #ddd; padding: 20px; border-radius: 10px; background: #fff;">
            <img src="${escapeHtml(drink.image || "assets/img/latte.jpg")}" alt="${escapeHtml(drink.name)}" style="width:100%; max-height:320px; object-fit:cover; border-radius:8px; margin-bottom:16px;" />
            <span class="badge ${drink.type === "Коктейлі" ? "badge-cocktail" : "badge-hot"}">${escapeHtml(drink.type || "Напій")}</span>
            <h2 style="margin-top:10px; margin-bottom:10px;">${escapeHtml(drink.name)}</h2>
            <p style="margin:6px 0; color:#555;">🕒 Час приготування: <strong>${Number(drink.timeMinutes) || 10} хв.</strong></p>
            <p style="margin:6px 0; color:#555;">🍸 Статус: <strong>${drink.alcohol ? "Містить алкоголь" : "Безалкогольний"}</strong></p>
            <p style="margin:12px 0; color:#333;"><strong>Інгредієнти:</strong> ${escapeHtml(drink.ingredients || "Не вказано")}</p>
            <p style="margin:12px 0; color:#333;"><strong>Інструкція приготування:</strong> ${escapeHtml(drink.instructions || "Не вказано")}</p>
            <div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">
                <button type="button" data-save-id="${drink.id}" style="padding:8px 16px; background:#2e7d32; color:#fff; border:none; border-radius:4px; cursor:pointer;">Зберегти рецепт</button>
                <a href="/" data-link style="padding:8px 16px; background:#444; color:#fff; text-decoration:none; border-radius:4px;">← Назад до каталогу</a>
                <a href="/saved" data-link style="padding:8px 16px; background:#8B0000; color:#fff; text-decoration:none; border-radius:4px;">Збережені рецепти</a>
            </div>
        </article>
    `;
}

async function renderHomeView(container) {
  container.innerHTML = `
        <h2>Пошук і список рецептів напоїв</h2>
        <div style="margin-bottom: 18px;">
            <input id="search-input" type="text" placeholder="Пошук за назвою або інгредієнтом (наприклад: м'ята, лайм, вино)..." style="width: 100%; max-width: 480px; padding: 10px; border-radius: 6px; border: 1px solid #ccc;" />
        </div>
        <div id="router-notice" style="margin-bottom: 12px; color: #1b5e20; font-weight: 600;"></div>
        <div id="catalog-results"><p>Завантаження...</p></div>
    `;

  const searchInput = document.getElementById("search-input");
  const resultsBox = document.getElementById("catalog-results");

  const initialDrinks = await fetchCocktails("");
  if (resultsBox) {
    resultsBox.innerHTML = renderDrinksList(initialDrinks, {
      showSaveBtn: true,
      showRemoveBtn: false,
    });
  }

  if (searchInput && resultsBox) {
    searchInput.addEventListener("input", async () => {
      const filtered = await fetchCocktails(searchInput.value);
      resultsBox.innerHTML = renderDrinksList(filtered, {
        showSaveBtn: true,
        showRemoveBtn: false,
      });
    });
  }
}

async function renderCocktailDetailView(container, params) {
  const id = Number(params.id);
  const apiDrinks = await fetchCocktails("");
  const saved = await getSavedCocktailsFromDB();
  const drink =
    apiDrinks.find((d) => Number(d.id) === id) ||
    catalogDrinks.find((d) => Number(d.id) === id) ||
    saved.find((d) => Number(d.id) === id);

  if (!drink) {
    renderNotFoundView(
      container,
      `Рецепт з ідентифікатором #${escapeHtml(params.id)} не знайдено.`,
    );
    return;
  }

  container.innerHTML = `
        <div id="router-notice" style="margin-bottom: 12px; color: #1b5e20; font-weight: 600;"></div>
        ${renderDrinkDetailCard(drink)}
    `;
}

async function renderSavedCocktailsView(container) {
  const savedItems = await getSavedCocktailsFromDB();
  container.innerHTML = `
        <h2>Збережені рецепти (сховище «cocktails» — офлайн-перегляд)</h2>
        <div id="router-notice" style="margin-bottom: 12px; color: #1b5e20; font-weight: 600;"></div>
        ${renderDrinksList(savedItems, { showSaveBtn: false, showRemoveBtn: true })}
    `;
}

function renderNotFoundView(
  container,
  message = "Сторінку не знайдено (404).",
) {
  container.innerHTML = `
        <section style="padding: 24px; background: #fff; border: 1px solid #ddd; border-radius: 8px; max-width: 520px;">
            <h2>404 — Маршрут не знайдено</h2>
            <p style="color:#555;">${escapeHtml(message)}</p>
            <a href="/" data-link style="display:inline-block; margin-top:12px; padding:10px 18px; background:#8B0000; color:#fff; text-decoration:none; border-radius:4px;">Повернутися на головну</a>
        </section>
    `;
}

const routes = [
  { path: "/", view: renderHomeView },
  { path: "/cocktails/:id", view: renderCocktailDetailView },
  { path: "/saved", view: renderSavedCocktailsView },
];

function matchRoute(path) {
  let cleanPath = path.split("?")[0] || "/";
  if (cleanPath === "/index.html") {
    cleanPath = "/";
  }
  const pathParts = cleanPath.split("/").filter(Boolean);

  for (const route of routes) {
    const routeParts = route.path.split("/").filter(Boolean);
    if (routeParts.length !== pathParts.length) continue;

    const params = {};
    const isMatch = routeParts.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = decodeURIComponent(pathParts[index]);
        return true;
      }
      return part === pathParts[index];
    });

    if (isMatch) {
      return { view: route.view, params };
    }
  }

  return null;
}

async function renderCurrentRoute(pathname = location.pathname) {
  const container = document.getElementById("app");
  if (!container) return;

  container.innerHTML = "";
  const matched = matchRoute(pathname);

  if (!matched) {
    renderNotFoundView(container);
    return;
  }

  await matched.view(container, matched.params);
}

function navigateTo(path) {
  if (path === location.pathname) {
    renderCurrentRoute(path);
    return;
  }
  history.pushState(null, "", path);
  renderCurrentRoute(path);
}

document.addEventListener("click", async (event) => {
  const link = event.target.closest("a[data-link]");
  if (link) {
    event.preventDefault();
    navigateTo(link.getAttribute("href"));
    return;
  }

  const saveBtn = event.target.closest("button[data-save-id]");
  if (saveBtn) {
    const id = Number(saveBtn.dataset.saveId);
    const list = await fetchCocktails("");
    const drink =
      list.find((d) => Number(d.id) === id) ||
      catalogDrinks.find((d) => Number(d.id) === id);
    if (drink) {
      await saveCocktailToDB(drink);
      const current = await getSavedCocktailsFromDB();
      saveLocalSavedDrinks(current);
      const notice = document.getElementById("router-notice");
      if (notice) {
        notice.textContent = `Рецепт «${drink.name}» збережено у сховищі "cocktails" для офлайн-перегляду.`;
      }
    }
    return;
  }

  const removeBtn = event.target.closest("button[data-remove-id]");
  if (removeBtn) {
    const id = Number(removeBtn.dataset.removeId);
    await removeCocktailFromDB(id);
    await renderCurrentRoute("/saved");
  }
});

window.addEventListener("popstate", () => {
  renderCurrentRoute(location.pathname);
});

window.addEventListener("DOMContentLoaded", () => {
  renderCurrentRoute(location.pathname);
});
