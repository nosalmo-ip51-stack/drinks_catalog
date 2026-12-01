const API_URL =
  "https://www.thecocktaildb.com/api/json/v1/1/search.php?s=margarita";

function showLoading(isLoading) {
  const statusBox = document.getElementById("status-message");
  if (!statusBox) return;
  if (isLoading) {
    statusBox.style.color = "#333";
    statusBox.textContent = "Завантаження рецептів...";
  } else {
    statusBox.textContent = "";
  }
}

function showError(message) {
  const statusBox = document.getElementById("status-message");
  if (!statusBox) return;
  statusBox.style.color = "#b71c1c";
  statusBox.textContent = message;
}

function renderDrinks(drinks) {
  const listContainer = document.getElementById("cocktails-list");
  if (!listContainer) return;
  listContainer.innerHTML = drinks
    .map(
      (drink) => `
      <article class="recipe-card">
        <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}" style="width:100%; height:200px; object-fit:cover;" />
        <div style="padding:12px;">
          <h3>${drink.strDrink}</h3>
          <p>${drink.strInstructions || ""}</p>
        </div>
      </article>
    `,
    )
    .join("");
}

async function loadData() {
  const app = document.getElementById("app");
  if (app && !document.getElementById("refresh-btn")) {
    app.innerHTML = `
      <h2>Популярні рецепти (API TheCocktailDB)</h2>
      <button id="refresh-btn" style="padding:8px 16px; background:#8B0000; color:#fff; border:none; border-radius:4px; cursor:pointer; margin-bottom:12px;">Оновити дані</button>
      <div id="status-message" style="margin:10px 0; font-weight:600;"></div>
      <div id="cocktails-list" class="cards"></div>
    `;
    document.getElementById("refresh-btn").addEventListener("click", loadData);
  }

  const listContainer = document.getElementById("cocktails-list");
  const statusBox = document.getElementById("status-message");

  if (statusBox) statusBox.textContent = "";
  if (listContainer) listContainer.innerHTML = "";

  showLoading(true);

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Сервер відповів кодом ${response.status}`);
    }

    const data = await response.json();
    console.log("Отримані дані від API:", data);

    if (!data.drinks) {
      throw new Error("Рецептів за такою назвою не знайдено");
    }

    renderDrinks(data.drinks);
  } catch (error) {
    console.error("Деталі помилки для розробника:", error);

    if (!navigator.onLine || error.message.includes("Failed to fetch")) {
      showError("Не вдалося завантажити дані. Спробуйте пізніше.");
    } else {
      showError(error.message);
    }
  } finally {
    showLoading(false);
  }
}

window.addEventListener("DOMContentLoaded", loadData);
