const paths = {
  search: "M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  x: "M6 6l12 12M18 6 6 18",
  add: "M5 12h14M12 5v14",
  tick: "M4 12l5 5L20 6",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  arrow: "M3 12h18M14 5l7 7-7 7",
  swap: "M3 7h17l-4-4M21 17H4l4 4",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
  pencil: "M4 15 16 3l5 5-12 12-6 1zM13 6l5 5",
  shuffle: "M3 6h3c5 0 7 12 12 12h3l-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3l-3-3",
  leaf: "M4 20 15 9M6 18C0 3 16 6 20 3c0 11-3 19-14 15Z",
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

const crew = [
  "Tomato",
  "Lemon",
  "Basil",
  "Strawberry",
  "Bread",
  "Mushroom",
  "Egg",
  "Eggplant",
  "Carrot",
];
const stickers = [
  "Tomato",
  "Lemon",
  "Strawberry",
  "Basil",
  "Mushroom",
  "Salmon",
  "Olive oil",
  "Mozzarella",
  "Pistachio",
];
const sheets = {
  "wild-crew": crew,
  "studio-stickers": stickers,
  "studio-extras": [
    "Bread",
    "Garlic",
    "Egg",
    "Honey",
    "Butter",
    "Thyme",
    "Cucumber",
    "Avocado",
    "Dill",
    "Peach",
    "Black pepper",
    "Cream",
    "Eggplant",
    "Carrot",
    "Orange",
    "Cheese",
  ],
  "market-produce": [
    "Tomato",
    "Basil",
    "Lemon",
    "Strawberry",
    "Carrot",
    "Eggplant",
    "Mushroom",
    "Garlic",
    "Potato",
    "Onion",
    "Bell pepper",
    "Zucchini",
    "Broccoli",
    "Spinach",
    "Cucumber",
    "Basket",
  ],
  "market-pantry": [
    "Apple",
    "Banana",
    "Orange",
    "Pear",
    "Peach",
    "Cherry",
    "Grape",
    "Avocado",
    "Mozzarella",
    "Olive oil",
    "Pistachio",
    "Honey",
    "Salmon",
    "Egg",
    "Cheese",
    "Bread",
  ],
};
function art(food) {
  if (rounds[4].includes(design)) return challengeArt(food);
  const special = characterSheet[design];
  if (special?.foods.includes(food))
    return sprite(special.id, special.foods, food, "mascot");
  for (const [id, sheet] of Object.entries(sheets)) {
    if (id === "wild-crew" && !["wild", "fight", "lucky"].includes(design))
      continue;
    if (id.startsWith("studio-") && design !== "studio") continue;
    if (sheet.includes(food)) return sprite(id, sheet, food);
  }
  return `<span class="art monogram" aria-hidden="true">${esc([...food][0])}</span>`;
}

function sprite(id, sheet, food, style = "") {
  const i = sheet.indexOf(food);
  const n = Math.sqrt(sheet.length);
  return `<span class="art ${style}" aria-hidden="true" style="background-image:url(art/${id}.webp);background-size:${n * 100}%;background-position:${((i % n) * 100) / (n - 1)}% ${(Math.floor(i / n) * 100) / (n - 1)}%"></span>`;
}

const previewButton = () =>
  button("preview", `Preview ${icon("arrow")}`, "", "primary");
const newCourse = () =>
  button(
    "new",
    `${icon("add")}Add course`,
    "",
    "new",
    courses.length === 10 ? "disabled" : "",
  );
const count = (c = current()) =>
  `<span class="count">${c.items.length} / 5</span>`;
function tabs() {
  if (courses.length > 3 && design !== "create") {
    return `<div class="line"><select id="course-list" aria-label="Active course">${courses
      .map(
        (c, i) =>
          `<option value="${i}" ${i === active ? "selected data-current" : ""}>${esc(label(i))}</option>`,
      )
      .join("")}</select>${newCourse()}</div>`;
  }
  return `<div class="line"><div class="rail courses">${courses
    .map((c, i) =>
      button(
        "course",
        i === active
          ? `<span data-current>${esc(label(i))}</span>`
          : esc(label(i)),
        i,
        "",
        `aria-pressed="${i === active}"`,
      ),
    )
    .join("")}</div>${newCourse()}</div>`;
}
function nameField() {
  return `<div class="name"><label for="name">${icon("pencil")}</label>
    <input id="name" aria-label="Course name" placeholder="Name this course" value="${esc(current().name)}" autocomplete="off">
    ${button("delete", icon("trash"), "", "plain", 'aria-label="Remove course"')}</div>`;
}
function picks() {
  return `<div class="picks">${current()
    .items.map((f) =>
      button(
        "remove",
        `${art(f)}<span>${esc(f)}</span>${icon("x")}`,
        f,
        "chosen",
        `aria-label="Remove ${esc(f)}"`,
      ),
    )
    .join("")}</div>`;
}
function editor(title) {
  return `<aside class="editor">${tabs()}${nameField()}
    <div class="line"><strong>${title}</strong>${count()}</div>
    ${current().items.length ? picks() : `<p class="hint">Pick up to five ingredients.</p>`}
    ${current().items.length === 5 ? '<p class="hint">Pick another to swap.</p>' : ""}
    </aside>`;
}
function search(prompt = "Find or add an ingredient") {
  return `<label class="search">${icon("search")}<input id="search" type="search" autocomplete="off"
    aria-label="Find or add an ingredient" placeholder="${prompt}" value="${esc(current().query)}"></label>`;
}
function pick(food, style = "option", custom = false) {
  const selected =
    design === "prep"
      ? same(held, food)
      : current().items.some((f) => same(f, food));
  return button(
    "pick",
    `${art(food)}<span>${custom ? "Add “" : ""}${esc(food)}${custom ? "”" : ""}</span>
    ${icon(selected ? "tick" : "add")}`,
    food,
    style,
    `aria-pressed="${selected}" aria-label="${esc(food)}"`,
  );
}
function stalls() {
  return `<div class="line categories">
    ${button("scroll", icon("prev"), -1, "plain", 'aria-label="Previous categories"')}
    <div class="rail stalls">${categories
      .map((cat, i) =>
        button(
          "category",
          esc(cat),
          i,
          "",
          `aria-pressed="${i === current().category}"`,
        ),
      )
      .join("")}</div>
    ${button("scroll", icon("next"), 1, "plain", 'aria-label="More categories"')}</div>`;
}
function options(list, style = "option") {
  return `<div class="options">${list.map((food) => pick(food, style)).join("")}</div>`;
}
function results() {
  const q = current().query.trim();
  if (q) {
    const list = matches(q);
    const alreadyAdded =
      design !== "prep" && current().items.some((f) => same(f, q));
    const custom = alreadyAdded
      ? '<p class="hint" role="status">Already in this course.</p>'
      : pick(q, "option custom", true);
    return `<div class="matches">${options(list)}
      ${list.some((f) => same(f, q)) ? "" : custom}</div>`;
  }
  if (design === "supper") {
    return `<div class="inline-list">${[
      "Tomato",
      "Basil",
      "Lemon",
      "Salmon",
      "Strawberry",
      "Pistachio",
    ]
      .filter((food) => !current().items.includes(food))
      .map((food) => pick(food))
      .join("")}</div>`;
  }
  if (design === "studio") return pairings();
  if (design === "wild") return "";
  if (discovery[design]) return discovery[design]();
  const list = catalogue[categories[current().category]];
  return (
    stalls() +
    options(
      list,
      list.every(
        (f) =>
          sheets["market-produce"].includes(f) ||
          sheets["market-pantry"].includes(f),
      )
        ? "tile"
        : "option",
    )
  );
}
const finder = () => `${search()}<div id="results">${results()}</div>`;
const brand = '<div class="brand">Cooking challenge</div>';

function market() {
  return `<div class="awning"></div><div class="wrap">
    <header>${art("Basket")}<div>${brand}<h1>Market Day</h1></div>${previewButton()}</header>
    <div class="market-body">
      ${editor("Your basket")}
      <section class="market-stall"><h2>Shop the stalls</h2>
        <p>Tap to fill your basket, one course at a time.</p>${finder()}
      </section>
    </div></div>`;
}

function supper() {
  return `<div class="wrap"><section class="invitation">${brand}
      <h1>Supper <i>Club</i></h1>
      <img src="art/supper-etching.webp" alt="">
      <p>You write the menu.<br>Someone else does the cooking.</p>
    </section><section class="paper"><header><h2>Menu</h2>${previewButton()}</header>
      ${courses
        .map(
          (
            c,
            i,
          ) => `<article><div class="line"><small>COURSE ${String(i + 1).padStart(2, "0")}</small>${count(c)}</div>
        ${
          i === active
            ? `${nameField()}${picks()}${search("Type a flavour + Enter")}<div id="results">${results()}</div>`
            : button(
                "course",
                `<span><b>${esc(label(i))}</b>${c.items.map(esc).join(" · ")}</span>${icon("pencil")}`,
                i,
                "closed",
              )
        }
        </article>`,
        )
        .join("")}${newCourse()}
    </section></div>`;
}

function wild() {
  const locked = deck.every((f) => current().items.includes(f));
  return `<div class="wrap"><header><div>${brand}<h1>Wild Card<span>!</span></h1></div>
      ${previewButton()}</header>
    <section class="game">${editor("Your hand")}
      <div class="play">
        <div class="manual"><h2>Pick your own</h2>${finder()}</div>
        <div class="line"><h2>Pick your cards</h2>
        ${button("deal", `${icon("shuffle")}Shuffle`, "", "shuffle", locked ? "disabled" : "")}</div>
        <p>${locked ? "All three locked! Tap a card to release it." : "Tap to keep. Shuffle the rest."}</p>
        <div class="deck">${deck.map((f) => pick(f, "card")).join("")}</div>
      </div>
    </section></div>`;
}

function plate(c, i) {
  const includes = c.items.some((f) => same(f, held));
  const action = held
    ? `${includes ? "Remove" : "Add"} ${held} ${includes ? "from" : "to"} ${label(i)}`
    : `Edit ${label(i)}`;
  return button(
    "plate",
    `<span class="dish">${c.items.map(art).join("") || icon("add")}</span>
    <strong ${i === active ? "data-current" : ""}>${esc(label(i))}</strong>${count(c)}
    <span class="instruction">${held ? (includes ? "Remove" : c.items.length === 5 ? "Swap" : "Add here") : i === active ? "Editing" : "Edit plate"}</span>`,
    i,
    "plate",
    `aria-label="${esc(action)}" aria-pressed="${held ? includes : i === active}"`,
  );
}
function prep() {
  return `<div class="wrap"><header><div>${brand}<h1>The Prep Table</h1></div>${previewButton()}</header>
    <div class="counter"><section class="setting">
      <div class="line holding">${
        held
          ? `<strong>${art(held)}${esc(held)} · Tap a plate</strong>${button("clear", "Done")}`
          : `<strong>Choose an ingredient, then tap a plate.</strong>`
      }${newCourse()}</div>
      <div class="plates rail">${courses.map(plate).join("")}</div>
      <div class="ticket">${nameField()}${picks()}</div>
    </section><section class="pantry"><h2>Pantry</h2>${finder()}</section></div></div>`;
}

// Deliberately small, editable flavour ideas, not recipe or safety advice.
const groups = [
  ["Tomato", "Basil", "Mozzarella", "Olive oil", "Lemon", "Bread"],
  ["Strawberry", "Basil", "Pistachio", "Lemon", "Honey", "Cream"],
  ["Salmon", "Lemon", "Cucumber", "Avocado", "Dill", "Olive oil"],
  ["Mushroom", "Garlic", "Butter", "Thyme", "Bread", "Egg"],
  ["Pear", "Cheese", "Honey", "Pistachio", "Apple", "Walnut"],
  ["Eggplant", "Tomato", "Garlic", "Olive oil", "Chickpea", "Mint"],
  ["Peach", "Mozzarella", "Basil", "Honey", "Olive oil", "Black pepper"],
  ["Carrot", "Orange", "Cumin", "Honey", "Lemon", "Almond"],
];
const byCategory = {
  Vegetables: ["Garlic", "Olive oil", "Lemon", "Thyme", "Butter", "Cheese"],
  Fruits: ["Honey", "Lemon", "Cream", "Pistachio", "Strawberry", "Peach"],
  "Meat & poultry": [
    "Thyme",
    "Garlic",
    "Butter",
    "Mushroom",
    "Lemon",
    "Black pepper",
  ],
  "Fish & seafood": [
    "Lemon",
    "Dill",
    "Garlic",
    "Olive oil",
    "Butter",
    "Cucumber",
  ],
  "Dairy & eggs": [
    "Honey",
    "Strawberry",
    "Peach",
    "Lemon",
    "Orange",
    "Pistachio",
  ],
  "Grains & starches": [
    "Butter",
    "Egg",
    "Mushroom",
    "Carrot",
    "Cheese",
    "Olive oil",
  ],
  "Pasta & noodles": [
    "Tomato",
    "Basil",
    "Mushroom",
    "Garlic",
    "Olive oil",
    "Cheese",
  ],
  Legumes: ["Tomato", "Lemon", "Olive oil", "Garlic", "Carrot", "Cucumber"],
  "Nuts & seeds": ["Honey", "Orange", "Strawberry", "Cream", "Peach", "Cheese"],
  "Herbs & spices": [
    "Lemon",
    "Olive oil",
    "Carrot",
    "Eggplant",
    "Garlic",
    "Tomato",
  ],
  "Pantry & condiments": [
    "Carrot",
    "Garlic",
    "Tomato",
    "Mushroom",
    "Egg",
    "Bread",
  ],
};
function pairings() {
  const { items } = current();
  const seed = items.findLast((f) => foods.includes(f));
  const category = categories.find((cat) => catalogue[cat].includes(seed));
  const ideas = groups.filter((g) => g.includes(seed)).flat();
  const suggestions = [
    ...new Set([...ideas, ...(byCategory[category] || []), ...stickers]),
  ]
    .filter((f) => !items.includes(f))
    .slice(0, 6);
  return `<h2>${seed ? `Try with <em>${esc(seed)}</em>` : items.length ? "More ideas" : "Start with a favourite"}</h2>
    <div class="ideas">${suggestions.map((f) => pick(f, "idea")).join("")}</div>`;
}
function studio() {
  return `<div class="wrap"><header><div>${brand}<h1>Flavour <em>Studio</em></h1></div>${previewButton()}</header>
    <div class="book"><section class="sketch">${tabs()}${nameField()}
      <div class="line"><span class="note">Your flavour mix</span>${count()}</div>
      ${current().items.length ? picks() : `<div class="doodle">${art("Tomato")}${art("Basil")}<span>What goes together?</span></div>`}
      <p>${current().items.length === 5 ? "Pick a new flavour to swap." : "Pick a flavour to discover its partners."}</p>
    </section><section class="inspire">${finder()}</section></div></div>`;
}

const views = { market, supper, wild, prep, studio };
