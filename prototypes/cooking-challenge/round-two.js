const characterSheet = {
  fight: {
    id: "fight-fresh",
    foods: [
      "Tomato",
      "Banana",
      "Broccoli",
      "Eggplant",
      "Lemon",
      "Shrimp",
      "Mushroom",
      "Cheese",
      "Strawberry",
    ],
  },
  lucky: {
    id: "lucky-friends",
    foods: [
      "Strawberry",
      "Egg",
      "Avocado",
      "Tomato",
      "Carrot",
      "Grape",
      "Broccoli",
      "Peach",
      "Cheese",
      "Lemon",
      "Apple",
      "Bread",
      "Mushroom",
      "Cherry",
      "Honey",
      "Eggplant",
    ],
  },
};

// Keep each course's browsing position, even across changes of design.
const browsing = new WeakMap();
function session() {
  if (!browsing.has(current()))
    browsing.set(current(), {
      picnic: 0,
      garden: 0,
      diner: "Specials",
      fight: ["Tomato", "Broccoli"],
      reels: ["Strawberry", "Egg", "Avocado"],
      locks: [false, false, false],
    });
  return browsing.get(current());
}
const includesFood = (food) => current().items.some((f) => same(f, food));
const draw = (pool) => pool[Math.floor(Math.random() * pool.length)];
const browse = (prompt) =>
  `<section class="browse">${search(prompt)}<div id="results">${results()}</div></section>`;
const heading = (title, picture = "") =>
  `<header>${picture}<div>${brand}<h1>${title}</h1></div>${previewButton()}</header>`;

function slotBar(title) {
  const filled = current().items;
  return `<section class="slotbar">
    <div class="details">${tabs()}${nameField()}</div>
    <div class="slots"><div class="line"><strong>${title}</strong>${count()}</div>
    <div class="pockets">${filled
      .map((f) =>
        button(
          "remove",
          `${art(f)}<span>${esc(f)}</span>${icon("x")}`,
          f,
          "chosen",
          `aria-label="Remove ${esc(f)}"`,
        ),
      )
      .join("")}
      ${Array.from({ length: 5 - filled.length }, (_, i) => `<span class="open-slot" aria-hidden="true">${filled.length + i + 1}</span>`).join("")}
    </div></div>
  </section>`;
}

const hampers = [
  ["Capri afternoon", ["Tomato", "Basil", "Mozzarella"]],
  ["Berry picking", ["Strawberry", "Honey", "Pistachio"]],
  ["The ploughman’s", ["Bread", "Cheese", "Apple"]],
  ["By the water", ["Salmon", "Lemon", "Cucumber"]],
];
function setButton(items, title) {
  const missing = items.filter((f) => !includesFood(f));
  const fits = missing.length + current().items.length <= 5;
  return !fits
    ? `<p class="full">Choose one above to add or swap.</p>`
    : button(
        "bundle",
        !missing.length
          ? `${icon("tick")} Added`
          : `${icon("add")} ${title} (${missing.length})`,
        "",
        "bundle",
        missing.length ? "" : "disabled",
      );
}
function picnicIdeas() {
  const n = session().picnic;
  const [name, foods] = hampers[n];
  return `<section class="spread">
    <div class="line"><h2>Picnic pairings</h2><div class="pager">
      ${button("picnic", icon("prev"), -1, "plain", 'aria-label="Previous pairing"')}
      <span>${n + 1} / ${hampers.length}</span>
      ${button("picnic", icon("next"), 1, "plain", 'aria-label="Next pairing"')}</div></div>
    <div class="plateau"><img src="art/picnic-${n}.webp" alt="">
      <div><h3>${name}</h3><p>Pick one or pack the set.</p>
      <div class="tastes">${foods.map((f) => pick(f, "bite")).join("")}</div>
      ${setButton(foods, "Pack the set")}</div>
    </div>
  </section>`;
}
function picnic() {
  return `<div class="wrap">${heading("Picnic Club")}
    <div class="outing">${editor("In the hamper")}${browse("Find or add an ingredient")}</div></div>`;
}

function nextDuel() {
  const s = session();
  const pool = characterSheet.fight.foods.filter(
    (f) => !includesFood(f) && !s.fight.includes(f),
  );
  const left = draw(pool);
  s.fight = [left, draw(pool.filter((f) => f !== left))];
}
function duel() {
  const s = session();
  if (s.fight.some(includesFood)) nextDuel();
  return `<div class="duel">
    <div class="line"><h2>Who makes the cut?</h2>${button("pass", `${icon("shuffle")} Skip both`)}</div>
    <div class="ring">${s.fight
      .map((f, i) =>
        button(
          "win",
          `${art(f)}<span>${icon("add")}${f}</span>`,
          i,
          ["Shrimp", "Strawberry", "Broccoli"].includes(f)
            ? "fighter faces-left"
            : "fighter",
          `aria-label="Choose ${f}"`,
        ),
      )
      .join("")}
      <b aria-hidden="true">VS</b></div>
    <p>Tap a winner to ${current().items.length === 5 ? "swap it into your lineup" : "add it to your lineup"}.</p></div>`;
}
function fight() {
  return `<div class="wrap">${heading("Food Fight!")}
    ${slotBar("Your lineup")}${browse("Pick your own ingredient")}</div>`;
}

const crops = {
  "Sun-ripened": [
    "Tomato",
    "Strawberry",
    "Peach",
    "Bell pepper",
    "Cherry",
    "Grape",
  ],
  Crisp: ["Cucumber", "Apple", "Carrot", "Bell pepper", "Broccoli", "Pear"],
  Zesty: ["Lemon", "Basil", "Orange", "Garlic", "Onion", "Tomato"],
  Earthy: ["Mushroom", "Potato", "Eggplant", "Spinach", "Zucchini", "Carrot"],
  Creamy: ["Avocado", "Mozzarella", "Banana", "Cheese", "Egg", "Pistachio"],
};
function cropList() {
  const s = session();
  return `<div class="garden-tags">${Object.keys(crops)
    .map((tag, i) =>
      button("tag", tag, i, "", `aria-pressed="${i === s.garden}"`),
    )
    .join("")}</div>
    <div class="seeds">${Object.values(crops)
      [s.garden].map((f) => pick(f, "seed"))
      .join("")}</div>`;
}
function garden() {
  return `<div class="wrap">${heading("Garden Party", '<img src="art/garden-border.webp" alt="">')}
    <div class="orchard">${editor("Your harvest")}
      <section><h2>What sounds good?</h2>${browse("Find or add an ingredient")}</section>
    </div></div>`;
}

function dinerList() {
  const recent = [
    ...new Set(courses.filter((c) => c !== current()).flatMap((c) => c.items)),
  ];
  const daily = [
    "Egg",
    "Tomato",
    "Bread",
    "Cheese",
    "Avocado",
    "Mushroom",
    "Strawberry",
    "Honey",
  ];
  const menus = {
    Specials: daily,
    ...(recent.length ? { "Other courses": recent } : {}),
    ...catalogue,
  };
  const section = Object.hasOwn(menus, session().diner)
    ? session().diner
    : "Specials";
  return `<div class="menu-top">
    <select id="menu-section" aria-label="Menu section">${Object.keys(menus)
      .map(
        (m) => `<option ${section === m ? "selected" : ""}>${esc(m)}</option>`,
      )
      .join("")}</select>
    ${button("chef", `${icon("shuffle")} Chef’s pick`, "", "", menus[section].every(includesFood) ? "disabled" : "")}</div>
    <div class="specials">${menus[section].map((f) => pick(f, "dish-row")).join("")}</div>`;
}
function diner() {
  return `<div class="wrap">${heading("Short Order", '<img src="art/short-order.webp" alt="">')}
    <div class="service"><div class="pad"><div class="line"><strong>Guest check</strong><small>No. ${String(active + 1).padStart(3, "0")}</small></div>
      ${editor("On the ticket")}</div>
    ${browse("Find or add an ingredient")}</div></div>`;
}

function machine() {
  const { reels, locks } = session();
  return `<section class="machine">
    <div class="marquee"><span></span><h2>Spin a trio</h2><span></span></div>
    <div class="wheels">${reels
      .map(
        (f, i) => `<div class="wheel">${pick(f, "reel")}
      ${button("hold", locks[i] ? `${icon("tick")} Held` : "Hold", i, "lock", `aria-pressed="${locks[i]}" aria-label="Hold ${f}"`)}
    </div>`,
      )
      .join("")}</div>
    <div class="controls">${button("spin", `${icon("shuffle")} Spin`, "", "spin", locks.every(Boolean) ? "disabled" : "")}${setButton(reels, "Add trio")}</div>
    <p>${locks.every(Boolean) ? "Release a hold to spin again." : "Tap to add. Hold a favourite before spinning."}</p>
  </section>`;
}
function lucky() {
  return `<div class="wrap">${heading("Lucky Dip")}
    <div class="arcade">${slotBar("Your picks")}${browse("Pick your own ingredient")}</div></div>`;
}

const discovery = {
  picnic: picnicIdeas,
  fight: duel,
  garden: cropList,
  diner: dinerList,
  lucky: machine,
};
Object.assign(views, { picnic, fight, garden, diner, lucky });

app.addEventListener("change", ({ target }) => {
  if (target.id === "menu-section") {
    session().diner = target.value;
    render("#menu-section");
  }
});
app.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target || !discovery[design]) return;
  const s = session();
  const i = Number(target.dataset.value);
  switch (target.dataset.action) {
    case "picnic":
      s.picnic = (s.picnic + i + hampers.length) % hampers.length;
      break;
    case "bundle": {
      const list = design === "lucky" ? s.reels : hampers[s.picnic][1];
      const missing = list.filter((f) => !includesFood(f));
      if (missing.length + current().items.length > 5) return;
      current().items.push(...missing);
      $('[role="status"]').textContent =
        `Added ${missing.join(", ")}. ${current().items.length} of 5.`;
      break;
    }
    case "pass":
      nextDuel();
      break;
    case "win":
      return choose(s.fight[i]);
    case "tag":
      s.garden = i;
      break;
    case "chef": {
      const menu = Array.from(
        app.querySelectorAll(".dish-row"),
        (b) => b.dataset.value,
      );
      const unpicked = menu.filter((f) => !includesFood(f));
      return choose(draw(unpicked));
    }
    case "hold":
      s.locks[i] = !s.locks[i];
      break;
    case "spin": {
      const pool = characterSheet.lucky.foods.filter(
        (f) => !s.reels.includes(f) && !includesFood(f),
      );
      s.reels = s.reels.map((f, n) =>
        s.locks[n]
          ? f
          : pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
      );
      break;
    }
    default:
      return;
  }
  render();
  if (
    target.dataset.action === "spin" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    app.querySelectorAll(".reel .art").forEach((el, n) => {
      if (!s.locks[n])
        el.animate(
          [
            { transform: "translateY(-100%)", opacity: 0 },
            { transform: "translateY(9%)", offset: 0.75 },
            { transform: "none", opacity: 1 },
          ],
          240 + n * 90,
        );
    });
  }
});
switchTo(location.hash.slice(1));
