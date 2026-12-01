const DB_NAME = "DrinksCatalogDB";
const DB_VERSION = 1;
const STORE_NAME = "cocktails";
const LS_ITEMS_KEY = "drinksCatalogItems";
const LS_MIGRATED_KEY = "drinksCatalogMigratedToIDB";

const initialRecipes = [
  {
    id: 1,
    name: "Латте Макіато",
    ingredients: "Еспресо, гаряче молоко, молочна піна",
    instructions:
      "Збийте молоко в піну, влийте у склянку та повільно додайте еспресо.",
    type: "Гарячі напої",
    timeMinutes: 15,
    alcohol: false,
    image: "assets/img/latte.jpg",
  },
  {
    id: 2,
    name: "Мохіто класичний",
    ingredients: "Білий ром, свіжа м’ята, лайм, цукор, содова, лід",
    instructions:
      "Розімніть м’яту з лаймом і цукром, додайте лід, ром та долийте содову.",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: true,
    image: "assets/img/mojito.jpg",
  },
  {
    id: 3,
    name: "Експрес-чай з м'ятою",
    ingredients: "Зелений чай, свіжа м’ята, лимон, мед",
    instructions:
      "Залийте чай і м’яту гарячою водою, настоюйте 5 хвилин, додайте мед і лимон.",
    type: "Гарячі напої",
    timeMinutes: 5,
    alcohol: false,
    image: "assets/img/tea.jpg",
  },
  {
    id: 4,
    name: "Маргарита",
    ingredients: "Текіла, лікер трипл-сек, сік лайма, сіль, лід",
    instructions:
      "Збовтайте всі інгредієнти з льодом у шейкері та процідіть у келих із соляною облямівкою.",
    type: "Коктейлі",
    timeMinutes: 7,
    alcohol: true,
    image: "assets/img/margarita.jpg",
  },
  {
    id: 5,
    name: "Безалкогольний Мохіто",
    ingredients: "Свіжа м’ята, лайм, тростинний цукор, спрайт або содова, лід",
    instructions:
      "Подрібніть лайм і м’яту з цукром, заповніть склянку льодом та долийте содову.",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: false,
    image: "assets/img/virgin_mojito.jpg",
  },
  {
    id: 6,
    name: "Глінтвейн",
    ingredients: "Червоне сухе вино, апельсин, кориця, гвоздика, мед",
    instructions:
      "Прогрійте вино зі спеціями та скибками апельсина на слабкому вогні, не доводячи до кипіння.",
    type: "Гарячі напої",
    timeMinutes: 20,
    alcohol: true,
    image: "assets/img/glintwein.jpg",
  },
];

function showStatus(message, isError = false) {
  const el = document.getElementById("status-message");
  if (!el) return;
  el.style.display = "block";
  el.style.background = isError ? "#ffe6e6" : "#eef7ee";
  el.style.color = isError ? "#900" : "#1b5e20";
  el.style.border = isError ? "1px solid #e57373" : "1px solid #81c784";
  el.textContent = message;
}

// Зберігає масив рецептів у localStorage у вигляді JSON-рядка
function saveToLocalStorage(items) {
  localStorage.setItem(LS_ITEMS_KEY, JSON.stringify(items));
}

// Зчитує рецепти з localStorage із захистом від пошкодженого JSON через try/catch
function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LS_ITEMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Пошкоджені дані в localStorage:", error);
    return [];
  }
}

// Відкриває базу даних IndexedDB та створює сховище об'єктів "cocktails" з keyPath "id"
function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB не підтримується цим браузером."));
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
    request.onerror = () =>
      reject(request.error || new Error("Не вдалося відкрити IndexedDB."));
  });
}

// Додає новий або оновлює існуючий рецепт у сховищі "cocktails" через транзакцію readwrite
async function addItem(item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Оновлює існуючий рецепт у сховищі "cocktails" за його id
async function updateItem(item) {
  return addItem(item);
}

// Повертає всі збережені рецепти зі сховища "cocktails" через транзакцію readonly
async function getAllItems() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Видаляє рецепт зі сховища "cocktails" за ключем id
async function deleteItem(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Одноразово переносить дані з localStorage у IndexedDB, якщо сховище порожнє
async function migrateFromLocalStorageIfNeeded() {
  const alreadyMigrated = localStorage.getItem(LS_MIGRATED_KEY) === "true";
  const existingItems = await getAllItems();
  const lsItems = loadFromLocalStorage();

  if (!alreadyMigrated && existingItems.length === 0) {
    const sourceItems = lsItems.length > 0 ? lsItems : initialRecipes;
    for (const item of sourceItems) {
      await addItem(item);
    }
    saveToLocalStorage(sourceItems);
    localStorage.setItem(LS_MIGRATED_KEY, "true");
  } else if (existingItems.length > 0 && !alreadyMigrated) {
    localStorage.setItem(LS_MIGRATED_KEY, "true");
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderRecipes(recipes) {
  const listEl = document.getElementById("drinks-list");
  const countEl = document.getElementById("drinks-count");

  if (countEl) {
    countEl.textContent = `Збережено рецептів: ${recipes.length}`;
  }

  if (!listEl) return;

  if (recipes.length === 0) {
    listEl.innerHTML =
      "<p>Рецептів поки немає. Додайте перший рецепт формою нижче.</p>";
    return;
  }

  listEl.innerHTML = recipes
    .map(
      (drink) => `
        <article class="recipe-card" style="opacity: ${drink.alcohol ? 0.92 : 1}; border: 1px solid ${drink.alcohol ? "#ffcccc" : "#ccffcc"};">
            <div class="card-image">
                <span class="badge ${drink.type === "Коктейлі" ? "badge-cocktail" : "badge-hot"}">${escapeHtml(drink.type || "Напій")}</span>
                <img src="${escapeHtml(drink.image || "assets/img/latte.jpg")}" alt="${escapeHtml(drink.name)}" style="width:100%; height:200px; object-fit:cover; border-radius:8px 8px 0 0;" />
            </div>
            <div class="card-content" style="padding:15px;">
                <h3 style="margin-top:0; margin-bottom:8px; color:#333;">${escapeHtml(drink.name)}</h3>
                <p style="margin:4px 0; color:#555;"><strong>Інгредієнти:</strong> ${escapeHtml(drink.ingredients || "—")}</p>
                <p style="margin:4px 0; color:#555;"><strong>Приготування:</strong> ${escapeHtml(drink.instructions || "—")}</p>
                <p style="margin:4px 0; color:#666;">🕒 Час: <strong>${Number(drink.timeMinutes) || 10} хв.</strong></p>
                <p style="margin:4px 0; color:#666;">🍸 Статус: <strong>${drink.alcohol ? "Містить алкоголь" : "Безалкогольний"}</strong></p>
                <div style="margin-top:12px; display:flex; gap:8px;">
                    <button type="button" data-action="edit" data-id="${drink.id}" style="padding:6px 12px; cursor:pointer;">Редагувати</button>
                    <button type="button" data-action="delete" data-id="${drink.id}" style="padding:6px 12px; cursor:pointer; background:#b71c1c; color:#fff; border:none; border-radius:4px;">Видалити</button>
                </div>
            </div>
        </article>
    `,
    )
    .join("");
}

async function refreshFromIndexedDB() {
  const items = await getAllItems();
  saveToLocalStorage(items);
  renderRecipes(items);
}

function resetForm() {
  const form = document.getElementById("recipe-form");
  const idInput = document.getElementById("recipe-id");
  const titleEl = document.getElementById("form-title");
  const cancelBtn = document.getElementById("cancel-edit-btn");

  if (form) form.reset();
  if (idInput) idInput.value = "";
  if (titleEl) titleEl.textContent = "Додати / оновити рецепт";
  if (cancelBtn) cancelBtn.style.display = "none";
}

function fillFormForEdit(recipe) {
  document.getElementById("recipe-id").value = recipe.id;
  document.getElementById("recipe-name").value = recipe.name;
  document.getElementById("recipe-ingredients").value =
    recipe.ingredients || "";
  document.getElementById("recipe-instructions").value =
    recipe.instructions || "";
  document.getElementById("recipe-type").value = recipe.type || "Коктейлі";
  document.getElementById("recipe-time").value = recipe.timeMinutes || 10;
  document.getElementById("recipe-image").value =
    recipe.image || "assets/img/latte.jpg";
  document.getElementById("recipe-alcohol").checked = Boolean(recipe.alcohol);
  document.getElementById("form-title").textContent =
    `Редагування рецепта #${recipe.id}`;
  document.getElementById("cancel-edit-btn").style.display = "inline-block";
}

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("recipe-form");
  const listEl = document.getElementById("drinks-list");
  const cancelBtn = document.getElementById("cancel-edit-btn");

  try {
    await openDB();
    await migrateFromLocalStorageIfNeeded();
    await refreshFromIndexedDB();
  } catch (error) {
    console.error("Помилка ініціалізації сховища:", error);
    showStatus(
      "Локальна база IndexedDB недоступна в поточному режимі браузера. Перевірте налаштування приватності або дозволи сховища.",
      true,
    );
    const fallbackItems = loadFromLocalStorage();
    renderRecipes(fallbackItems.length ? fallbackItems : initialRecipes);
    return;
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        const rawId = document.getElementById("recipe-id").value;
        const allCurrent = await getAllItems();
        const nextId = rawId
          ? Number(rawId)
          : allCurrent.length
            ? Math.max(...allCurrent.map((x) => Number(x.id) || 0)) + 1
            : 1;

        const recipe = {
          id: nextId,
          name: document.getElementById("recipe-name").value.trim(),
          ingredients: document
            .getElementById("recipe-ingredients")
            .value.trim(),
          instructions: document
            .getElementById("recipe-instructions")
            .value.trim(),
          type: document.getElementById("recipe-type").value,
          timeMinutes:
            Number(document.getElementById("recipe-time").value) || 10,
          image:
            document.getElementById("recipe-image").value.trim() ||
            "assets/img/latte.jpg",
          alcohol: document.getElementById("recipe-alcohol").checked,
        };

        if (rawId) {
          await updateItem(recipe);
          showStatus(`Рецепт «${recipe.name}» оновлено в IndexedDB.`);
        } else {
          await addItem(recipe);
          showStatus(
            `Рецепт «${recipe.name}» збережено в IndexedDB для офлайн-перегляду.`,
          );
        }

        resetForm();
        await refreshFromIndexedDB();
      } catch (error) {
        console.error("Помилка збереження рецепта:", error);
        showStatus("Не вдалося зберегти рецепт у базі даних.", true);
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", resetForm);
  }

  if (listEl) {
    listEl.addEventListener("click", async (event) => {
      const btn = event.target.closest("button[data-action]");
      if (!btn) return;

      const action = btn.dataset.action;
      const id = Number(btn.dataset.id);

      try {
        if (action === "delete") {
          await deleteItem(id);
          showStatus(`Рецепт #${id} видалено з IndexedDB.`);
          await refreshFromIndexedDB();
        } else if (action === "edit") {
          const items = await getAllItems();
          const found = items.find((item) => Number(item.id) === id);
          if (found) {
            fillFormForEdit(found);
          }
        }
      } catch (error) {
        console.error("Помилка CRUD-операції:", error);
        showStatus("Помилка під час виконання операції з рецептом.", true);
      }
    });
  }
});
