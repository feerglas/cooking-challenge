// Keep old round URLs and direct links working as the gallery grows.
const studies = {
  market: "Market Day",
  supper: "Supper Club",
  wild: "Wild Card",
  prep: "The Prep Table",
  studio: "Flavour Studio",
  picnic: "Picnic Club",
  fight: "Food Fight",
  garden: "Garden Party",
  diner: "Short Order",
  lucky: "Lucky Dip",
  snack: "Snack Pack",
  super: "Super Chef",
  bites: "Wild Bites",
  create: "Creator",
  share: "Share",
  viewer: "Viewer",
};
const rounds = {
  1: ["market", "supper", "wild", "prep", "studio"],
  2: ["market", "wild", "picnic", "fight", "garden", "diner", "lucky"],
  3: ["snack", "super", "bites"],
  4: ["create", "share", "viewer"],
};
const number = (id) =>
  String(Object.keys(studies).indexOf(id) + 1).padStart(2, "0");
const categories = Object.keys(catalogue);
const foods = Object.values(catalogue).flat();
const course = (name = "", items = []) => ({
  name,
  items,
  query: "",
  category: 0,
});
const sample = () => [
  course("Starter", ["Tomato", "Basil", "Mozzarella", "Smoked salt"]),
  course("Main", ["Salmon", "Lemon", "Olive oil"]),
  course("Dessert", ["Strawberry", "Basil", "Pistachio"]),
];
let courses = [course()];
let active = 0;
let design = "market";
let held = "";
let deck = ["Tomato", "Lemon", "Basil"];
const $ = (selector) => document.querySelector(selector);
const app = $("#app");
const dialog = $("dialog");
const current = () => courses[active];
const label = (i) => courses[i].name.trim() || `Course ${i + 1}`;
const esc = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (action, content, value = "", style = "", attrs = "") =>
  `<button type="button" data-action="${action}" data-value="${esc(value)}" class="${style}" ${attrs}>${content}</button>`;

$("#design").innerHTML = Object.keys(studies)
  .map((id) => `<option value="${id}">${number(id)} · ${studies[id]}</option>`)
  .join("");
$("#design").onchange = (e) => switchTo(e.target.value);
$("#round").onchange = (e) => switchTo("", e.target.value);
function switchTo(
  id,
  round = new URLSearchParams(location.search).get("round"),
  fragment = "",
) {
  if (!Object.hasOwn(rounds, round)) round = "4";
  if (id && !rounds[round].includes(id)) {
    round =
      Object.keys(rounds).findLast((r) => rounds[r].includes(id)) || round;
  }
  const lineup = rounds[round];
  design = lineup.includes(id) ? id : round === "2" ? "picnic" : lineup[0];
  if ($("#gallery").dataset.round !== round) {
    $("#gallery").dataset.round = round;
    $("#round").value = round;
    $("#switcher").innerHTML = lineup
      .map((key) =>
        button("design", `<small>${number(key)}</small>${studies[key]}`, key),
      )
      .join("");
  }
  document.body.className = design;
  if (round === "4") document.body.classList.add("bites", "challenge");
  if (fragment) document.body.classList.add("recipient");
  document.title = `${studies[design]} · Cooking challenge`;
  $("#design").value = design;
  for (const b of $("#switcher").children)
    b.setAttribute("aria-pressed", b.dataset.value === design);
  const url = new URL(location.href);
  url.hash = fragment || design;
  url.searchParams.set("round", round);
  if (url.href !== location.href) history.replaceState(null, "", url);
  render();
  window.scrollTo(0, 0);
}

function render(focus) {
  const old = document.activeElement;
  const keyboard = app.contains(old) && old.matches("button:focus-visible");
  const plateOffset = $(".plates")?.scrollLeft || 0;
  app.innerHTML = views[design]();
  if ($(".plates")) $(".plates").scrollLeft = plateOffset;
  for (const el of app.querySelectorAll(
    ".stalls [aria-pressed=true], .plate:has([data-current]), .challenge .courses [aria-pressed=true]",
  )) {
    const rail = el.parentElement;
    if (
      el.offsetLeft < rail.scrollLeft ||
      el.offsetLeft + el.offsetWidth > rail.scrollLeft + rail.clientWidth
    ) {
      rail.scrollLeft = el.offsetLeft - (rail.clientWidth - el.offsetWidth) / 2;
    }
  }
  const target = focus
    ? $(focus)
    : Array.from(app.querySelectorAll("button")).find(
        (b) =>
          b.dataset.action === old.dataset.action &&
          b.dataset.value === old.dataset.value,
      );
  if (target && !dialog.open) target.focus({ preventScroll: !focus });
  else if (keyboard && !dialog.open) $("#search")?.focus();
}

function show(title, body) {
  dialog.innerHTML = `<header><h2 id="dialog-title">${esc(title)}</h2>
    ${button("close", icon("x"), "", "plain", 'aria-label="Close"')}</header>${body}`;
  dialog.showModal();
}

function preview() {
  const missing = courses.findIndex((c) => !c.name.trim() || !c.items.length);
  if (missing !== -1) {
    active = missing;
    const needsName = !current().name.trim();
    render(needsName ? "#name" : "#search");
    const input = $(needsName ? "#name" : "#search");
    input.setCustomValidity(
      needsName
        ? `Name course ${missing + 1} first.`
        : `Choose at least one ingredient for ${label(active)}.`,
    );
    input.reportValidity();
    return;
  }
  if (design === "create") return reviewChallenge();
  show(
    "Ready to share",
    `<div class="summary">${courses
      .map(
        (c, i) =>
          `<article><small>COURSE ${i + 1}</small><h3>${esc(c.name)}</h3><p>${c.items.map(esc).join(" · ")}</p></article>`,
      )
      .join("")}</div>
    <p>Creating the challenge would lock this menu. Anyone with the link could read and forward it.</p>
    <p><strong>Preview only.</strong> Nothing has been saved or shared.</p>
    ${button("close", "Back to editing", "", "primary")}`,
  );
}

function matches(text) {
  return foods.filter((f) =>
    f.toLowerCase().includes(text.trim().toLowerCase()),
  );
}
function same(a, b) {
  return a.toLowerCase() === b.toLowerCase();
}
function updateItems(index, food, replace = -1) {
  const c = courses[index];
  const exists = c.items.findIndex((f) => same(f, food));
  if (exists === -1 && replace === -1 && c.items.length === 5) {
    show(
      `Swap in ${food}`,
      `<p>${esc(label(index))} has five ingredients. Which one should go?</p>
      ${c.items.map((f, i) => button("swap", `${design === "create" ? art(f) : ""}${esc(f)} ${icon("swap")}`, i, "swap")).join("")}`,
    );
    dialog.querySelectorAll(".swap").forEach((b, i) => {
      b.onclick = () => {
        dialog.close();
        updateItems(index, food, i);
      };
    });
    return;
  }
  if (exists !== -1) c.items.splice(exists, 1);
  else if (replace !== -1) c.items[replace] = food;
  else c.items.push(food);
  c.query = "";
  active = index;
  $('[role="status"]').textContent =
    `${food} ${exists !== -1 ? "removed from" : "added to"} ${label(index)}. ${c.items.length} of 5.`;
  render(design === "supper" ? "#search" : undefined);
}

function choose(food) {
  if (design !== "prep") return updateItems(active, food);
  held = held === food ? "" : food;
  current().query = "";
  render(held ? `[data-action="plate"][data-value="${active}"]` : "#search");
}

app.addEventListener("change", ({ target }) => {
  if (target.id === "course-list") {
    active = Number(target.value);
    render("#course-list");
  }
});
app.addEventListener("input", ({ target }) => {
  target.setCustomValidity("");
  if (target.id === "name") {
    current().name = target.value;
    document.querySelectorAll("[data-current]").forEach((el) => {
      el.textContent = label(active);
    });
  }
  if (target.id === "search") {
    current().query = target.value;
    $("#results").innerHTML = results();
  }
});
app.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.target.id === "name" && e.key === "Enter") $("#search").focus();
  if (e.target.id !== "search") return;
  const q = current().query.trim();
  if (e.key === "Escape") {
    current().query = "";
    render("#search");
  }
  if (e.key === "ArrowDown") {
    e.preventDefault();
    $("#results button")?.focus();
  }
  if (q && e.key === "Enter") {
    e.preventDefault();
    const list = matches(q);
    const food = list.find((f) => same(f, q)) || list[0] || q;
    if (design !== "prep" && current().items.some((f) => same(f, food))) {
      e.target.setCustomValidity("Already in this course.");
      e.target.reportValidity();
    } else {
      choose(food);
      if (!dialog.open && design !== "prep") $("#search").focus();
    }
  }
});
function deal() {
  const pool = crew.filter(
    (f) => !deck.includes(f) && !current().items.includes(f),
  );
  deck = deck.map((f) => {
    if (current().items.includes(f) || !pool.length) return f;
    return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
  });
  render();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const { action, value } = b.dataset;
  switch (action) {
    case "design":
      switchTo(value);
      break;
    case "sample":
    case "reset":
      courses = action === "sample" ? sample() : [course()];
      active = 0;
      held = "";
      deck = ["Tomato", "Lemon", "Basil"];
      switchTo(
        action === "reset" && rounds[4].includes(design) ? "create" : design,
      );
      break;
    case "course":
      active = Number(value);
      render("#name");
      break;
    case "new":
      if (courses.length >= 10) return;
      active = courses.push(course()) - 1;
      render("#name");
      break;
    case "delete":
      show(
        `Remove ${label(active)}?`,
        `<p>This also removes its ingredients.</p>
        ${button("confirm", "Remove course", "", "primary")} ${button("close", "Cancel")}`,
      );
      break;
    case "confirm":
      dialog.close();
      courses.splice(active, 1);
      if (!courses.length) courses.push(course());
      active = Math.min(active, courses.length - 1);
      render("#name");
      break;
    case "category":
      current().category = Number(value);
      current().query = "";
      render();
      break;
    case "scroll": {
      const rail = $(".stalls");
      rail.scrollBy({ left: Number(value) * rail.clientWidth * 0.8 });
      break;
    }
    case "pick":
      choose(value);
      break;
    case "remove":
      updateItems(active, value);
      break;
    case "deal":
      deal();
      break;
    case "plate":
      if (held) updateItems(Number(value), held);
      else {
        active = Number(value);
        render("#name");
      }
      break;
    case "clear":
      held = "";
      render("#search");
      break;
    case "preview":
      preview();
      break;
    case "close":
      dialog.close();
      break;
  }
});
