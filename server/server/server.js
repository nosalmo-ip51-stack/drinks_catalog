const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Локальний набір рецептів напоїв домену (Варіант №15)
const cocktails = [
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

// Роздача статичних файлів клієнтської частини з папки server/public
app.use(express.static(path.join(__dirname, "../..")));

// GET /api/cocktails?search=... — локальний пошук та список рецептів
app.get("/api/cocktails", (req, res) => {
  const query = String(req.query.search || "")
    .trim()
    .toLowerCase();

  const filtered = !query
    ? cocktails
    : cocktails.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query) ||
          item.ingredients.toLowerCase().includes(query),
      );

  res.status(200).json(filtered);
});

// GET /api/cocktails/:id — один рецепт за id або 404
app.get("/api/cocktails/:id", (req, res) => {
  const id = Number(req.params.id);
  const cocktail = cocktails.find((item) => item.id === id);

  if (!cocktail) {
    return res
      .status(404)
      .json({ error: `Рецепт з id=${req.params.id} не знайдено` });
  }

  return res.status(200).json(cocktail);
});

// Обробка неіснуючих /api/* маршрутів кодом 404 у форматі JSON
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Ендпоінт API не знайдено" });
});

app.listen(PORT, () => {
  console.log(`Сервер каталогу напоїв запущено: http://localhost:${PORT}`);
});
