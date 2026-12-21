const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value) => Math.max(0, Math.min(1, value));
const portrait = matchMedia("(max-width:768px) and (orientation:portrait)");
const mobile = () => portrait.matches;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const onScreen = (el) => {
  const box = el.getBoundingClientRect();
  return box.height > 0 && box.top < innerHeight && box.bottom > 0;
};

for (const grid of all("[data-count]")) {
  const item = grid.firstElementChild;
  while (grid.childElementCount < Number(grid.dataset.count)) grid.append(item.cloneNode(true));
}

async function intro() {
  const curtain = one(".preloader");
  const marks = all("img", curtain);
  const skip =
    location.search === "?no-preload" ||
    location.hash ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ready = Promise.allSettled([
    document.fonts.ready,
    loadGlyphs(),
    ...marks.map((mark) => mark.decode()),
  ]);
  if (!skip) {
    marks.forEach((mark, i) => (mark.style.width = [4.62, 3.36, 2.32, 2.32, 1.94, 0.79][i] + "rem"));
    let index = marks.length - 1;
    const step = () => {
      marks.forEach((mark, i) => mark.classList.toggle("active", i === index));
      index = (index + marks.length - 1) % marks.length;
    };
    const timer = setInterval(step, 200);
    await Promise.all([ready, pause(200)]);
    clearInterval(timer);
    index = marks.length - 1;
    step();
    await pause(200);
    for (index = marks.length - 1; index >= 0; index--) {
      marks.forEach((mark, i) => mark.classList.toggle("active", i === index));
      await pause(200);
    }
  } else await ready;
  curtain.classList.add("done");
  one(".main-hero").classList.add("show");
  await pause(skip ? 0 : 800);
  curtain.remove();
}
const header = one("header");
const toggle = one(".button", header);
const menu = one(".dropdown");
function openMenu(open) {
  header.classList.toggle("menu-open", open);
  header.classList.remove("away");
  menu.inert = !open;
  toggle.setAttribute("aria-expanded", open);
}
toggle.onclick = () => openMenu(menu.inert);
all(".menu-items li").forEach((item, i) => {
  item.style.setProperty("--enter", 400 + i * 35 + "ms");
  const link = one("a", item);
  link.onclick = (event) => {
    event.preventDefault();
    one(link.dataset.anchor).scrollIntoView();
    menu.animate([{ opacity: 1 }, { opacity: 0 }], 250).onfinish = () => {
      openMenu(false);
      menu.getAnimations({ subtree: true }).forEach((a) => a.finish());
    };
  };
});
one(".logo", header).onclick = () => {
  openMenu(false);
  scrollTo({ top: 0, behavior: "smooth" });
};
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") openMenu(false);
  if (event.target.matches("[role=button]") && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    event.target.click();
  }
});
for (const line of all(".hover-line")) {
  line.parentElement.onmouseenter = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    line.style.transformOrigin = event.clientX < left + width / 2 ? "left" : "right";
  };
}

function activate(item) {
  for (const child of item.parentElement.children) child.classList.toggle("active", child === item);
}
function tester() {
  const section = one(".type-tester");
  const sample = one("textarea", section);
  const fit = () => {
    sample.style.height = "auto";
    sample.style.height = sample.scrollHeight + "px";
  };
  function update() {
    for (const input of all("input", section)) {
      const { value, min, max } = input;
      input.closest(".range-slider").style.setProperty("--x", (100 * (value - min)) / (max - min) + "%");
      input.title = value + input.dataset.unit;
      const size = input.matches(".fs");
      sample.style.setProperty(
        "--" + input.className,
        (size && mobile() ? 47 : value) / 100 + (size ? "rem" : "em"),
      );
    }
    sample.style.setProperty("--fw", mobile() ? 700 : one(".fw").value);
    sample.style.fontFamily = one(".ff").value;
    fit();
  }
  section.oninput = update;
  for (const item of all(".i,.c", section))
    item.onclick = () => {
      activate(item);
      if (item.dataset.color) section.style.setProperty("--background", item.dataset.color);
      else {
        sample.dataset.align = item.dataset.align;
        sample.style.setProperty("--ta", item.dataset.align);
        fit();
      }
    };
  document.fonts.ready.then(update);
  document.fonts.addEventListener("loadingdone", fit);
  addEventListener("resize", update);
  update();
}
tester();

async function loadGlyphs() {
  const data = await fetch("assets/jsons/glyphset.json").then((r) => r.json());
  all(".expander").forEach((group, i) => {
    const grid = one(".letter-grid", group),
      panel = one(".inner", group),
      button = one(".picker", group);
    const tip = one(".tooltip", group);
    const opened = () => group.classList.contains("is-open");
    for (const { char, style } of data[["latin", "cyrillic", "figures"][i]]) {
      const cell = document.createElement("div");
      cell.className = "frame";
      cell.textContent = char;
      if (style) cell.dataset.styleVariation = style;
      grid.append(cell);
    }
    panel.classList.toggle("fully-open", opened());
    button.setAttribute("aria-expanded", opened());
    panel.ontransitionend = (e) => {
      if (e.target !== panel) return;
      panel.style.height = "";
      panel.classList.toggle("fully-open", opened());
    };
    button.onclick = () => {
      const height = panel.offsetHeight;
      panel.classList.remove("fully-open");
      panel.style.height = height + "px";
      group.classList.toggle("is-open");
      button.setAttribute("aria-expanded", opened());
      panel.getBoundingClientRect();
      panel.style.height = opened() ? panel.scrollHeight + "px" : "0";
    };
    grid.onpointerover = (e) => {
      const cell = e.target;
      if (!cell.matches(".frame")) return;
      one(".letter", tip).textContent = cell.textContent;
      tip.dataset.styleVariation = cell.dataset.styleVariation || "";
      const zone = tip.parentNode;
      let x = cell.offsetLeft,
        y = cell.offsetTop + cell.offsetHeight;
      if (x + tip.offsetWidth > zone.clientWidth) x -= tip.offsetWidth;
      if (y + tip.offsetHeight > zone.clientHeight) y = cell.offsetTop - tip.offsetHeight;
      tip.style.transform = "translate(" + x + "px," + y + "px)";
    };
  });
}
intro();

function selectOnHover(selector, change) {
  const options = all(selector);
  options.forEach((item, index) => {
    const choose = () => {
      activate(item);
      change(item, index);
    };
    item.onmouseenter = item.onfocus = item.onclick = choose;
  });
  change(options[0], 0);
}
selectOnHover(".weights-part li", (item) => {
  const type = one(".playground-title");
  type.style.setProperty("--width", item.matches(".wide") ? 100 : item.matches(".condensed") ? 10 : 50);
  type.style.setProperty("--weight", item.dataset.fw);
  type.style.setProperty("--x", item.dataset.x);
});
const examples = all(".features-playground svg");
selectOnHover(".picks .pick", (_, index) =>
  examples.forEach((svg, i) => (svg.style.opacity = Number(i === index))),
);
for (const box of all(".animated-numbers .inner")) box.style.setProperty("--ink", box.dataset.color);
for (const svg of all(".exat-animation svg")) {
  svg.onpointerenter = () => {
    if (svg.getAnimations({ subtree: true }).length) return;
    const palette = ["#0000cb", "#2546ff", "#5c92ff", "#c9edfd"];
    all("path", svg).forEach((p, i) => {
      const colors = [1, 2, 3, 4].map((step) => palette[(Math.floor(i / 4) + 4 - step) % 4]);
      p.animate({ fill: colors }, { duration: 225, easing: "steps(3,end)" });
    });
  };
}
const flipbook = one("[data-interval]");
let frame = 0;
setInterval(() => {
  frame = (frame + 1) % flipbook.childElementCount;
  Array.from(flipbook.children).forEach(
    (img, i) => (img.style.visibility = i === frame ? "visible" : "hidden"),
  );
}, Number(flipbook.dataset.interval));

const videos = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting)
      target.play().catch((error) => {
        if (error.name !== "AbortError") console.warn(error);
      });
    else target.pause();
  }
});
all("video").forEach((v) => videos.observe(v));

function slider(root) {
  const track = one(".splide__track", root);
  const list = one(".splide__list", root);
  const prev = one(".prev", root),
    next = one(".next", root);
  const step = () => list.children[1].offsetLeft - list.children[0].offsetLeft;
  function refresh() {
    prev.classList.toggle("disabled", track.scrollLeft < 2);
    next.classList.toggle("disabled", track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
  }
  prev.onclick = () => track.scrollBy({ left: -step(), behavior: "smooth" });
  next.onclick = () => track.scrollBy({ left: step(), behavior: "smooth" });
  track.onscroll = refresh;
  new ResizeObserver(refresh).observe(track);
  track.onpointerdown = (e) => {
    if (e.pointerType !== "mouse") return;
    e.preventDefault();
    const origin = track.scrollLeft;
    track.setPointerCapture(e.pointerId);
    track.style.scrollSnapType = "none";
    track.onpointermove = (m) => (track.scrollLeft = origin + e.clientX - m.clientX);
    track.onlostpointercapture = () => {
      track.onpointermove = null;
      track.style.scrollSnapType = "";
    };
  };
}
all(".slider-frame:not([data-speed])").forEach(slider);
function watchMotion(el, animations) {
  const observer = new IntersectionObserver(([entry]) => {
    for (const motion of animations) entry.isIntersecting ? motion.play() : motion.pause();
  });
  observer.observe(el);
}
for (const row of all(".marquee-slider .slider-frame")) {
  const list = one(".splide__list", row);
  const speed = Number(row.dataset.speed);
  const tiles = Array.from(list.children);
  for (const tile of tiles) list.append(tile.cloneNode(true));
  let motion;
  const visible = new IntersectionObserver(([entry]) => {
    if (motion) entry.isIntersecting ? motion.play() : motion.pause();
  });
  visible.observe(row);
  new ResizeObserver(() => {
    const distance = list.children[tiles.length].offsetLeft - list.firstElementChild.offsetLeft;
    motion?.cancel();
    motion = list.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-" + distance + "px)" }],
      {
        duration: ((distance / Math.abs(speed)) * 1000) / 60,
        iterations: Infinity,
        direction: speed < 0 ? "reverse" : "normal",
      },
    );
    if (!onScreen(row)) motion.pause();
  }).observe(list);
}
const cards = all(".language-block .text-card");
const cycle = (cards.length - 1) * 3600;
for (const card of cards.slice(1)) card.style.transform = "translateY(100%)";
watchMotion(
  one(".language-block"),
  cards.slice(1).map((card, i) =>
    card.animate(
      [
        {
          transform: "translateY(100%)",
          offset: (i * 3600 + 1800) / cycle,
          easing: "cubic-bezier(.87,0,.13,1)",
        },
        { transform: "none", offset: ((i + 1) * 3600) / cycle },
        { transform: "none", offset: 1 },
      ],
      { duration: cycle, iterations: Infinity },
    ),
  ),
);

const cursor = { x: innerWidth / 2, y: innerHeight / 2 };
const turntables = all("[data-count]:not(.proximity-letters)").map((grid) => ({
  grid,
  items: all(".rotator", grid).map((el) => ({ el, angle: 0 })),
}));
const arrow = one(".rotation-frame .media");
const wall = one(".proximity-letters");
const letters = all(".letter", wall);
const stops = [
  [0, 228, "#ff0b00"],
  [0.125, 228, "#ff0b00"],
  [0.25, 200, "#ff6200"],
  [0.35, 160, "#ffae00"],
  [0.45, 138, "#ffce2e"],
  [0.55, 110, "#5c92ff"],
  [0.75, 70, "#2546ff"],
  [1, 42, "#0000cb"],
];
let radius = 0,
  hover = false,
  wallFrame = 0;
function paintLetters() {
  wallFrame = 0;
  if (!onScreen(wall)) return;
  const rect = wall.getBoundingClientRect();
  const size =
    Math.max(0.001, radius) * 6 * parseFloat(getComputedStyle(document.documentElement).fontSize);
  letters.forEach((el, i) => {
    const x = rect.left + (((i % 20) + 0.5) * rect.width) / 20;
    const y = rect.top + ((Math.floor(i / 20) + 0.5) * rect.height) / 12;
    const d = Math.hypot(x - cursor.x, y - cursor.y) / size;
    let color = hover ? "#0000cb" : "#2546ff",
      weight = 42;
    if (d < 1) {
      const j = stops.findIndex((stop) => stop[0] > d);
      const [a, light, from] = stops[j - 1],
        [b, bold, to] = stops[j];
      const mix = (d - a) / (b - a);
      weight = (light + (bold - light) * mix).toFixed(1);
      color = "color-mix(in srgb," + from + "," + to + " " + mix * 100 + "%)";
    }
    el.style.setProperty("--color", color);
    el.style.setProperty("--fw", weight);
    el.style.setProperty("--opacity", hover ? clamp((2.5 - d) / 1.5) : 1);
  });
}
function requestWall() {
  if (!wallFrame) wallFrame = requestAnimationFrame(paintLetters);
}
function grow(active) {
  const start = performance.now(),
    from = radius;
  hover = active;
  function tick(now) {
    if (hover !== active) return;
    const t = clamp((now - start) / 400);
    radius = from + (Number(active) - from) * (1 - (1 - t) ** 4);
    requestWall();
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
wall.onmouseenter = () => grow(true);
wall.onmouseleave = () => grow(false);
const numbers = all(".numbers .number");
let phase = 0,
  goal = 0,
  motion = 0;
function updateMotion() {
  motion = 0;
  let moving = false;
  if (onScreen(one(".numbers"))) {
    phase += (goal - phase) * 0.1;
    numbers.forEach(
      (number, i) => (number.style.transform = "translateY(" + 55 * Math.sin(3.5 - 0.6 * i + phase) + "%)"),
    );
    moving = Math.abs(goal - phase) > 0.001;
  }
  for (const { grid, items } of turntables) {
    if (!onScreen(grid)) continue;

    const x = mobile() ? innerWidth / 2 : cursor.x;
    const y = mobile() ? innerHeight / 2 : cursor.y;
    for (const item of items) {
      const r = item.el.getBoundingClientRect();
      const target = (Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2) * 180) / Math.PI + 90;
      const delta = target - item.angle - 360 * Math.round((target - item.angle) / 360);
      if (Math.abs(delta) < 0.1) continue;
      item.angle += delta * 0.1;
      item.el.style.transform = "rotate(" + item.angle + "deg)";
      moving = true;
    }
  }
  if (moving) motion = requestAnimationFrame(updateMotion);
}
function track() {
  if (!motion) motion = requestAnimationFrame(updateMotion);
  if (onScreen(wall)) requestWall();
}
addEventListener("mousemove", (e) => {
  cursor.x = e.clientX;
  cursor.y = e.clientY;
  if (onScreen(arrow)) {
    const rect = arrow.parentNode.getBoundingClientRect();
    const angle = Math.atan2(cursor.y - rect.top - rect.height / 2, cursor.x - rect.left - rect.width / 2);
    arrow.style.transform = "rotate(" + 45 * Math.round((angle * 4) / Math.PI - 2) + "deg)";
  }
  track();
});

const rings = one(".circles");
const orbits = all(".media", rings).map((el, i) =>
  el.animate(
    { transform: ["rotate(0)", "rotate(360deg)"] },
    { duration: 32000 - 4000 * i, delay: i * 100, iterations: Infinity },
  ),
);
watchMotion(rings, orbits);
let pulse = 0;
function accelerate() {
  cancelAnimationFrame(pulse);
  const start = performance.now();
  function tick(now) {
    const t = clamp((now - start) / 10000);
    for (const orbit of orbits) orbit.updatePlaybackRate(t === 1 ? 1 : 1 + 9 * 2 ** (-10 * t));
    if (t < 1 && onScreen(rings)) pulse = requestAnimationFrame(tick);
    else for (const orbit of orbits) orbit.updatePlaybackRate(1);
  }
  tick(start);
}
const film = one(".sticky-block");
const sheets = all(".inner", film);
const wipe = one(".type-demo-block .media-frame");
const falling = all(".glyph-black-section .title-block .title,.main-title>span:first-child").map((el) => {
  el.classList.add("characters");
  const chars = Array.from(el.textContent.trim(), (letter) => {
    const span = document.createElement("span");
    span.textContent = letter;
    return span;
  });
  el.replaceChildren(...chars);
  return { el, chars };
});

const reveal = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("visible");
      reveal.unobserve(target);
    }
  },
  { rootMargin: "0px 0px -10% 0px" },
);
const titles = all("[reveal-title]").map((el) => ({ el, original: el.innerHTML }));
function lineBreaks() {
  for (const { el, original } of titles) {
    el.innerHTML = original;
    if (!el.getClientRects().length) continue;
    const words = el.textContent
      .trim()
      .split(/\s+/)
      .map((text, i) => {
        const span = document.createElement("span");
        span.textContent = text;
        span.style.setProperty("--delay", (el.dataset.stagger || 0.1) * i + "s");
        return span;
      });
    const breaks = all("br", el).length && mobile();
    const firstLine = el.firstChild.textContent.trim();
    const split = breaks ? firstLine.split(/\s+/).length : -1;
    el.replaceChildren();
    words.forEach((word, i) => el.append(i === split ? document.createElement("br") : " ", word));
    const lines = new Map();
    for (const word of words) {
      if (!lines.has(word.offsetTop)) lines.set(word.offsetTop, []);
      lines.get(word.offsetTop).push(word);
    }
    el.replaceChildren();
    for (const row of lines.values()) {
      const line = document.createElement("span");
      line.className = "reveal-line";
      row.forEach((word, i) => {
        if (i) line.append(" ");
        line.append(word);
      });
      el.append(line);
    }
    if (!el.dataset.toggleActions || mobile()) reveal.observe(el);
  }
  const sticky = one(".circle-animation .sticky");
  sticky.style.setProperty("--half", sticky.offsetHeight / 2 + "px");
}
let last = scrollY,
  side;
function scrollScene() {
  const y = scrollY;
  const rect = film.getBoundingClientRect();
  const pinned = !mobile() && rect.top <= 0 && rect.bottom >= innerHeight;
  header.classList.toggle("away", pinned || (y > 150 && y > last));
  if (y !== last && onScreen(one(".numbers"))) goal += 0.05;
  last = y;
  const layer = wipe.getBoundingClientRect();
  const offset = clamp((innerHeight / 2 - layer.top) / layer.height);
  one(".media:nth-child(2)", wipe).style.clipPath = "inset(" + offset * 100 + "% 0 0)";
  const circle = rings.getBoundingClientRect();
  const below = circle.top + circle.height / 2 > innerHeight / 2;
  if (side !== undefined && below !== side && onScreen(rings)) accelerate();
  side = below;
  sheets.slice(1).forEach((sheet, i) => {
    const progress = clamp(-rect.top / innerHeight - i);
    sheet.style.transform = mobile() ? "" : "translateY(" + (1 - progress) * 100 + "%)";
    if (progress > 0 && !mobile())
      all(".text", sheet).forEach((el, j) => {
        if (el.classList.contains("visible")) return;
        el.style.setProperty("--row-delay", j * 0.1 + "s");
        el.classList.add("visible");
      });
  });
  for (const { el, chars } of falling) {
    const box = el.getBoundingClientRect();
    const t = clamp((innerHeight - box.top) / ((innerHeight + box.height) / 2));
    const fade = mobile() && el.closest("footer");
    const lag = fade ? 0.15 : 0.1;
    chars.forEach((char, i) => {
      const f = clamp(t * (1 + lag * (chars.length - 1)) - i * lag);
      const remaining = f < 0.5 ? 1 - 2 * f * f : 2 * (1 - f) ** 2;
      char.style.transform = "translateY(" + (fade ? -25 : -105) * remaining + "%)";
      char.style.opacity = fade ? 1 - remaining : 1;
    });
  }
  track();
}
addEventListener("scroll", scrollScene, { passive: true });
let resizeTimer;
function layout() {
  lineBreaks();
  scrollScene();
}
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layout, 100);
});
document.fonts.ready.then(layout);
document.fonts.addEventListener("loadingdone", layout);
addEventListener("load", scrollScene);
scrollScene();
