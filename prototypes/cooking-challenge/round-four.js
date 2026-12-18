// 14–16 · One design, seen by the creator, sender and recipient.
// The 7 × 15 sheet follows catalogue.js, then smoked salt and the custom bag.
const cast = [...foods, "Smoked salt"].map((name) => name.toLowerCase());
paths.link =
  "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2";
function challengeArt(food) {
  const index = cast.indexOf(food.toLowerCase());
  const cell = index < 0 ? cast.length : index;
  const family = categories.findIndex((c) =>
    catalogue[c].includes(foods[cell]),
  );
  return `<span class="art family-${family}" aria-hidden="true"
    style="background-position:${((cell % 7) * 100) / 6}% ${(Math.floor(cell / 7) * 100) / 14}%"></span>`;
}

function poster(tagline, pair) {
  const picture = pair
    ? `<div class="duo" aria-hidden="true">${pair.map(art).join("")}</div>`
    : '<div class="runners" aria-hidden="true"></div>';
  return `<header>
    <h1>Cooking <span>Challenge<i>!</i></span></h1>
    ${picture}<p>${tagline}</p>
  </header>`;
}

const shelves = {
  "Quick add": [
    "Tomato",
    "Bread",
    "Lemon",
    "Basil",
    "Egg",
    "Strawberry",
    "Broccoli",
    "Banana",
  ],
  ...catalogue,
};
const shelfNames = Object.keys(shelves);
function ingredientShelf() {
  const shelf = current().shelf ?? 0;
  return `<div class="line browse-shelf">
    <select id="shelf" aria-label="Browse ingredients by category">
      ${shelfNames.map((name, i) => `<option ${i === shelf ? "selected" : ""}>${esc(name)}</option>`).join("")}
    </select>
    <div>
      ${button("shelf", icon("prev"), -1, "plain", 'aria-label="Previous category"')}
      ${button("shelf", icon("next"), 1, "plain", 'aria-label="Next category"')}
    </div>
  </div>${options(shelves[shelfNames[shelf]], "ingredient")}`;
}
function creator() {
  const n = current().items.length;
  return `<div class="wrap">
    ${poster("You pick the ingredients.<br>They figure out dinner.")}
    <section class="menu">
      <div class="line"><h2>Your menu</h2>${previewButton()}</div>
      <div class="course-tabs">${tabs()}</div>
      ${nameField()}
      <div class="line tally"><strong>${n === 5 ? "Pick another to swap" : n ? "Ingredients" : "Choose up to five ingredients"}</strong>${count()}</div>
      ${n ? picks() : ""}
      ${finder()}
    </section>
  </div>`;
}

function menuList(menu) {
  return `<ol class="menu-list">${menu
    .map(
      (c, i) => `
    <li>
      <h3><small>${String(i + 1).padStart(2, "0")}</small>${esc(c.name)}</h3>
      <ul>${c.items.map((food) => `<li>${art(food)}<span>${esc(food)}</span></li>`).join("")}</ul>
    </li>`,
    )
    .join("")}</ol>`;
}

function reviewChallenge() {
  show(
    "Your challenge",
    `${menuList(courses)}
    <p>Creating a link locks this menu. Anyone with the link can read it and pass it on.</p>
    <div class="line">
      ${button("close", "Keep editing")}
      ${button("publish", `Create link ${icon("arrow")}`, "", "primary")}
    </div>`,
  );
}

// The gallery can preview either finished screen before a draft is complete.
// Gallery samples never replace the draft unless the user starts a copy.
const finished = () => courses.every((c) => c.name.trim() && c.items.length);
const previewMenu = () => (finished() ? courses : sample());
const sampleNote = () =>
  finished() ? "" : "<small class='demo'>Example menu</small>";

// Keep the menu in the link fragment, so the static prototype also works offline.
function viewerLink(menu) {
  const url = new URL(location.href);
  url.hash =
    "viewer=" +
    encodeURIComponent(
      JSON.stringify(menu.map(({ name, items }) => [name, items])),
    );
  return url.href;
}
function sharing() {
  const menu = previewMenu();
  return `<div class="wrap">
    ${poster("Your part is done.<br>Time to pass the spatula.", ["Strawberry", "Bread"])}
    <section class="menu">
      <div class="line"><h2>Challenge ready!</h2><span class="seal">${icon("tick")}</span></div>
      <p>Send the link to your chef. The menu is locked, but anyone with the link can read it and pass it on.</p>
      <div class="copy-row">
        <label class="link-preview">
          ${icon("link")}
          <span>Challenge link</span>
          <input id="link" aria-label="Challenge link" readonly value="${esc(viewerLink(menu))}">
        </label>
        ${button("copy", "Copy link", "", "primary")}
      </div>
      <p id="copy-note" aria-live="polite">${location.protocol === "file:" ? "Local prototype link · Works on this device only." : "Prototype link · Nothing is saved on a server."}</p>
      ${sampleNote()}${menuList(menu)}
      ${button("see-menu", `View as recipient ${icon("arrow")}`, "", "open-menu")}
    </section>
  </div>`;
}
function viewer() {
  return `<div class="wrap">
    ${poster("They picked the ingredients.<br>You figure out dinner.", ["Broccoli", "Lemon"])}
    <section class="menu">
      <div class="line"><h2>You’re up, chef!</h2>${sampleNote()}</div>
      <p>Cook each course using exactly the ingredients below.</p>
      ${menuList(previewMenu())}
      <details>
        <summary>Food safety &amp; allergies</summary>
        Players choose these ingredients. Check allergies and dietary needs first.
        Skip anything unsafe, use a safe substitute or stop.
      </details>
      ${button("remix", `Start from this challenge ${icon("arrow")}`, "", "primary")}
    </section>
  </div>`;
}

async function copyLink() {
  const field = $("#link");
  const note = $("#copy-note");
  try {
    await navigator.clipboard.writeText(field.value);
    note.textContent =
      location.protocol === "file:"
        ? "Link copied! Works on this device only."
        : "Link copied!";
  } catch {
    field.focus();
    field.select();
    note.textContent = "Link selected. Copy it manually.";
  }
}

app.addEventListener("change", ({ target }) => {
  if (target.id !== "shelf") return;
  current().shelf = target.selectedIndex;
  render("#shelf");
});
document.addEventListener("click", (event) => {
  const target = event.target.closest("button[data-action]");
  if (!target) return;
  switch (target.dataset.action) {
    case "shelf": {
      const total = shelfNames.length;
      current().shelf =
        ((current().shelf ?? 0) + Number(target.dataset.value) + total) % total;
      render();
      break;
    }
    case "publish":
      dialog.close();
      switchTo("share");
      break;
    case "copy":
      copyLink();
      break;
    case "see-menu":
      switchTo("viewer");
      break;
    case "remix":
      courses = previewMenu().map((c) => course(c.name, [...c.items]));
      active = 0;
      switchTo("create");
      break;
  }
});

function openDraft() {
  const hash = location.hash.slice(1);
  if (!hash.startsWith("viewer=")) return switchTo(hash);
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(7)));
    if (!Array.isArray(data) || !data.length || data.length > 10)
      throw new Error();
    courses = data.map(([name, items]) => {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        !Array.isArray(items) ||
        !items.length ||
        items.length > 5 ||
        !items.every((f) => typeof f === "string" && f.trim())
      )
        throw new Error();
      return course(name, items);
    });
  } catch {
    switchTo("create");
    show(
      "Incomplete link",
      "<p>Check that you copied the whole challenge link.</p>",
    );
    return;
  }
  active = 0;
  switchTo("viewer", "4", hash);
}
Object.assign(views, { create: creator, share: sharing, viewer });
discovery.create = ingredientShelf;
window.onhashchange = openDraft;
openDraft();
