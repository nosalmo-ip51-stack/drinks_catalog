const STORAGE_KEY = "drinksCatalogItems";

const defaultDrinks = [
  {
    id: 1,
    name: "Латте Макіато",
    type: "Гарячі напої",
    timeMinutes: 15,
    alcohol: false,
    ingredients: "Еспресо, гаряче молоко, молочна піна",
    instructions: "Збийте молоко в піну та повільно влийте еспресо.",
    image: "assets/img/latte.jpg",
  },
  {
    id: 2,
    name: "Мохіто класичний",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: true,
    ingredients: "Білий ром, свіжа м’ята, лайм, цукор, содова, лід",
    instructions: "Розімніть м’яту з лаймом, додайте лід, ром і содову.",
    image: "assets/img/mojito.jpg",
  },
  {
    id: 3,
    name: "Експрес-чай з м'ятою",
    type: "Гарячі напої",
    timeMinutes: 5,
    alcohol: false,
    ingredients: "Зелений чай, м’ята, лимон, мед",
    instructions: "Заваріть чай із м’ятою 5 хвилин і додайте лимон.",
    image: "assets/img/tea.jpg",
  },
  {
    id: 4,
    name: "Маргарита",
    type: "Коктейлі",
    timeMinutes: 7,
    alcohol: true,
    ingredients: "Текіла, лікер трипл-сек, сік лайма, сіль, лід",
    instructions: "Збовтайте з льодом у шейкері та перелийте у келих.",
    image: "assets/img/margarita.jpg",
  },
  {
    id: 5,
    name: "Безалкогольний Мохіто",
    type: "Коктейлі",
    timeMinutes: 10,
    alcohol: false,
    ingredients: "Свіжа м’ята, лайм, цукор, содова, лід",
    instructions: "Подрібніть лайм і м’яту з льодом та долийте содову.",
    image: "assets/img/virgin_mojito.jpg",
  },
  {
    id: 6,
    name: "Глінтвейн",
    type: "Гарячі напої",
    timeMinutes: 20,
    alcohol: true,
    ingredients: "Червоне вино, апельсин, кориця, гвоздика, мед",
    instructions: "Прогрійте вино зі спеціями та апельсином без кипіння.",
    image: "assets/img/glintwein.jpg",
  },
];

let drinksState = [];
let isAnimationPaused = false;

// Завантажує реальні дані каталогу з localStorage або використовує базовий масив
function loadDrinksData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...defaultDrinks];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...defaultDrinks];
  } catch (error) {
    console.error("Помилка читання даних напоїв:", error);
    return [...defaultDrinks];
  }
}

function saveDrinksData(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Обчислює частку «наливання» (0.25..1.0) на основі реального часу приготування напою
function calculatePourRatio(timeMinutes) {
  const minutes = Number(timeMinutes) || 10;
  const clamped = Math.max(5, Math.min(25, minutes));
  return Number((clamped / 25).toFixed(2));
}

function getLiquidVariantClass(drink) {
  if (drink.type === "Коктейлі") return "pour-liquid--cocktail";
  if (drink.type === "Гарячі напої") return "pour-liquid--hot";
  return "";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Відображає картки рецептів із даних стану та прив'язує коефіцієнт наливання до кожного напою
function renderDrinks(items) {
  const listEl = document.getElementById("drinks-list");
  const countEl = document.getElementById("drinks-count");

  if (countEl) {
    countEl.textContent = `Рецептів у каталозі: ${items.length}`;
  }

  if (!listEl) return;

  listEl.innerHTML = items
    .map((drink) => {
      const ratio = calculatePourRatio(drink.timeMinutes);
      const percent = Math.round(ratio * 100);
      const liquidClass = getLiquidVariantClass(drink);

      return `
            <article class="recipe-card" data-id="${drink.id}" style="--pour-level: ${ratio}; border: 1px solid ${drink.alcohol ? "#ffcccc" : "#ccffcc"};">
                <div class="card-image">
                    <span class="badge ${drink.type === "Коктейлі" ? "badge-cocktail" : "badge-hot"}">${escapeHtml(drink.type)}</span>
                    <img src="${escapeHtml(drink.image || "assets/img/latte.jpg")}" alt="${escapeHtml(drink.name)}" style="width:100%; height:200px; object-fit:cover; border-radius:8px 8px 0 0;" />
                </div>
                <div class="card-content" style="padding:15px;">
                    <h3 style="margin-top:0; margin-bottom:8px; color:#333;">${escapeHtml(drink.name)}</h3>
                    <p style="margin:4px 0; color:#666;">🕒 Час: <strong>${Number(drink.timeMinutes) || 10} хв.</strong></p>
                    <p style="margin:4px 0; color:#666;">🍸 Статус: <strong>${drink.alcohol ? "Містить алкоголь" : "Безалкогольний"}</strong></p>

                    <div class="pour-meter">
                        <div class="pour-meter__header">
                            <span>Рівень наливання</span>
                            <span>${percent}%</span>
                        </div>
                        <div class="pour-glass" aria-hidden="true">
                            <div class="pour-liquid ${liquidClass}"></div>
                        </div>
                    </div>

                    <button type="button" class="pour-toggle-btn" data-toggle-card style="margin-top:12px; width:100%;">
                        Відкрити рецепт та налити
                    </button>

                    <div class="recipe-details">
                        <p style="margin:4px 0; font-size:14px; color:#444;"><strong>Інгредієнти:</strong> ${escapeHtml(drink.ingredients || "М’ята, лід, цитрус")}</p>
                        <p style="margin:4px 0; font-size:14px; color:#444;"><strong>Приготування:</strong> ${escapeHtml(drink.instructions || "Змішати інгредієнти та подати охолодженим.")}</p>
                    </div>
                </div>
            </article>
        `;
    })
    .join("");
}

// Перемикає відкриття картки й запускає/згортає CSS-анімацію наливання напою
function toggleRecipeCard(cardEl) {
  if (!cardEl) return;
  const isNowOpen = cardEl.classList.toggle("is-open");
  const btn = cardEl.querySelector("[data-toggle-card]");
  if (btn) {
    btn.textContent = isNowOpen
      ? "Згорнути картку"
      : "Відкрити рецепт та налити";
  }
}

// Керує станом паузи для всіх CSS-анімацій наливання на сторінці
function togglePourPause() {
  isAnimationPaused = !isAnimationPaused;
  document.body.classList.toggle("pour-paused", isAnimationPaused);
  const pauseBtn = document.getElementById("toggle-pour-pause-btn");
  if (pauseBtn) {
    pauseBtn.textContent = isAnimationPaused
      ? "Продовжити анімацію"
      : "Призупинити анімацію";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  drinksState = loadDrinksData();
  saveDrinksData(drinksState);
  renderDrinks(drinksState);

  const listEl = document.getElementById("drinks-list");
  const formEl = document.getElementById("add-recipe-form");
  const pauseBtn = document.getElementById("toggle-pour-pause-btn");

  if (listEl) {
    listEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-toggle-card]");
      if (!btn) return;
      const card = btn.closest(".recipe-card");
      toggleRecipeCard(card);
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", togglePourPause);
  }

  if (formEl) {
    formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("recipe-name").value.trim();
      const ingredients = document
        .getElementById("recipe-ingredients")
        .value.trim();
      const instructions = document
        .getElementById("recipe-instructions")
        .value.trim();
      const type = document.getElementById("recipe-type").value;
      const timeMinutes =
        Number(document.getElementById("recipe-time").value) || 10;
      const alcohol = document.getElementById("recipe-alcohol").checked;

      if (!name) return;

      const nextId = drinksState.length
        ? Math.max(...drinksState.map((d) => Number(d.id) || 0)) + 1
        : 1;

      const newDrink = {
        id: nextId,
        name,
        type,
        timeMinutes,
        alcohol,
        ingredients,
        instructions,
        image:
          type === "Коктейлі"
            ? "assets/img/mojito.jpg"
            : "assets/img/latte.jpg",
      };

      drinksState.push(newDrink);
      saveDrinksData(drinksState);
      renderDrinks(drinksState);
      formEl.reset();
    });
  }
});
