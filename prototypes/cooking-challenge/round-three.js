// The menus share the gallery's course, search, selection and preview actions.
characterSheet.snack = characterSheet.lucky;
characterSheet.super = characterSheet.fight;
characterSheet.bites = { id: "wild-crew", foods: crew };

function ingredientRow(title) {
  const n = current().items.length;
  return `<div class="line"><h2>${title}</h2>${count()}</div>
    ${n ? picks() : ""}
    ${n === 0 ? '<p class="hint">Choose up to five ingredients.</p>' : ""}
    ${n === 5 ? '<p class="hint">Choose another to swap.</p>' : ""}`;
}

// 11 · A lunchbox with an illustrated, always-available starter shelf.
function snack() {
  return `<div class="wrap">
    <header>
      ${art("Strawberry")}
      <div>${brand}<h1>Snack Pack</h1></div>
      ${art("Avocado")}
    </header>
    <section class="lunchbox">
      ${tabs()}
      <div class="filling">
        ${nameField()}
        ${ingredientRow("Ingredients")}
        ${finder()}
        ${previewButton()}
      </div>
    </section>
  </div>`;
}

function snackShelf() {
  return options(
    [
      "Tomato",
      "Egg",
      "Carrot",
      "Cheese",
      "Broccoli",
      "Lemon",
      "Bread",
      "Strawberry",
      "Mushroom",
      "Avocado",
      "Honey",
      "Eggplant",
    ],
    "friend",
  );
}

// 12 · Two comic panels: the course and the full ingredient index.
function superChef() {
  return `<div class="wrap">
    ${heading("Super Chef!")}
    <div class="comic">
      <section class="roster">
        ${tabs()}
        ${nameField()}
        ${ingredientRow("Your lineup")}
      </section>
      <section class="index">
        <div class="burst"><h2>Ingredients</h2>${art("Tomato")}</div>
        ${browse("Find or add an ingredient")}
      </section>
    </div>
  </div>`;
}

function ingredientIndex() {
  const category = categories[current().category];
  return `<select id="food-group" aria-label="Ingredient category">${categories
    .map(
      (name) =>
        `<option ${category === name ? "selected" : ""}>${esc(name)}</option>`,
    )
    .join("")}</select>
    ${options(catalogue[category])}`;
}
app.addEventListener("change", ({ target }) => {
  if (target.id !== "food-group") return;
  current().category = target.selectedIndex;
  render("#food-group");
});

// 13 · A poster beside a menu. Each course expands in place.
function menuCourse(c, i) {
  const index = String(i + 1).padStart(2, "0");
  if (i !== active) {
    return button(
      "course",
      `<small>${index}</small><span><b>${esc(label(i))}</b>${c.items.map(esc).join(" · ")}</span>${icon("pencil")}`,
      i,
      "closed",
    );
  }
  return `<article>
    <div class="line"><small>Course ${index}</small>${count()}</div>
    ${nameField()}
    ${picks()}
    ${search("Find or add an ingredient")}
    <div id="results">${results()}</div>
  </article>`;
}
function bites() {
  return `<div class="wrap">
    <header>
      ${brand}
      <h1>Wild <span>Bites<i>!</i></span></h1>
      <div class="runners" aria-hidden="true"></div>
      <p>You pick the ingredients.<br>They figure out dinner.</p>
    </header>
    <section class="menu">
      <div class="line"><h2>Your menu</h2>${previewButton()}</div>
      ${courses.map(menuCourse).join("")}
      ${newCourse()}
    </section>
  </div>`;
}
function quickAdds() {
  const quick = ["Tomato", "Lemon", "Basil", "Egg", "Bread", "Mushroom"];
  const full = current().items.length === 5;
  return `<p class="hint">${full ? "Choose another to swap." : "Quick add"}</p>
    ${
      full
        ? ""
        : options(
            quick.filter((f) => !includesFood(f)),
            "quick",
          )
    }`;
}

Object.assign(views, { snack, super: superChef, bites });
Object.assign(discovery, {
  snack: snackShelf,
  super: ingredientIndex,
  bites: quickAdds,
});
