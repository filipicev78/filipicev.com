const map = document.querySelector("[data-map]");
const view = map.querySelector(".map-view");
const plane = map.querySelector(".map-plane");
const links = [...map.querySelectorAll("[data-stop]")];
const details = [...map.querySelectorAll(".stop-detail")];
const controls = map.querySelector(".map-tools");
const zoomIn = controls.querySelector('[data-action="in"]');
const zoomOut = controls.querySelector('[data-action="out"]');
const reset = controls.querySelector('[data-action="reset"]');
const status = map.querySelector("[data-map-status]");

const zoomLevels = [1, 1.55, 2.15, 3];
let zoom = 0;
let x = 0;
let y = 0;
let drag = null;
let selected = "";

function showStop(stop, announce = false) {
  const active = details.find((detail) => detail.id === `stop-${stop}`);
  if (!active) return;

  selected = stop;
  for (const detail of details) detail.hidden = detail !== active;
  for (const link of links) {
    if (link.dataset.stop === stop) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  if (announce) status.textContent = `Showing ${active.querySelector("h3").textContent}.`;
  return active;
}

function currentStop() {
  const detail = details.find((item) => `#${item.id}` === location.hash);
  return detail ? detail.id.slice(5) : "ann-arbor";
}

function renderMap() {
  const scale = zoomLevels[zoom];
  const limitX = view.clientWidth * (scale - 1) / 2;
  const limitY = view.clientHeight * (scale - 1) / 2;
  x = Math.min(limitX, Math.max(-limitX, x));
  y = Math.min(limitY, Math.max(-limitY, y));
  plane.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  plane.style.setProperty("--inverse", 1 / scale);
  view.classList.toggle("is-zoomed", zoom > 0);
  zoomOut.disabled = zoom === 0;
  zoomIn.disabled = zoom === zoomLevels.length - 1;
  reset.disabled = zoom === 0;
}

function centerOn(stop) {
  const pin = links.find((link) => link.classList.contains("map-card") && link.dataset.stop === stop).parentElement;
  const scale = zoomLevels[zoom];
  x = (view.clientWidth / 2 - pin.offsetLeft) * scale;
  y = (view.clientHeight / 2 - pin.offsetTop) * scale;
  renderMap();
}

function changeZoom(next) {
  const previous = zoomLevels[zoom];
  zoom = Math.max(0, Math.min(next, zoomLevels.length - 1));
  if (previous === 1 && zoom > 0) {
    centerOn(selected);
  } else {
    const ratio = zoomLevels[zoom] / previous;
    x *= ratio;
    y *= ratio;
    renderMap();
  }
  status.textContent = `Map zoom ${Math.round(zoomLevels[zoom] * 100)} percent.`;
}

for (const link of links) {
  link.addEventListener("click", (event) => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const stop = link.dataset.stop;
    const detail = showStop(stop, true);
    history.replaceState(null, "", `#stop-${stop}`);
    if (zoom > 0 && !link.classList.contains("map-card")) centerOn(stop);
    if (event.pointerType === "touch") detail.scrollIntoView({block: "nearest"});
  });
}

zoomIn.addEventListener("click", () => changeZoom(zoom + 1));
zoomOut.addEventListener("click", () => changeZoom(zoom - 1));
reset.addEventListener("click", () => changeZoom(0));

view.addEventListener("pointerdown", (event) => {
  if (!zoom || event.button || event.target.closest("a")) return;
  drag = {pointer: event.pointerId, x: event.clientX - x, y: event.clientY - y};
  view.setPointerCapture(event.pointerId);
  view.classList.add("is-dragging");
});

view.addEventListener("pointermove", (event) => {
  if (drag?.pointer !== event.pointerId) return;
  x = event.clientX - drag.x;
  y = event.clientY - drag.y;
  renderMap();
});

view.addEventListener("lostpointercapture", () => {
  drag = null;
  view.classList.remove("is-dragging");
});

view.addEventListener("focusin", (event) => {
  const card = event.target.closest(".map-card");
  if (!zoom || !card) return;
  const border = view.getBoundingClientRect();
  const box = card.getBoundingClientRect();
  if (box.left < border.left || box.right > border.right || box.top < border.top || box.bottom > border.bottom) {
    centerOn(card.dataset.stop);
  }
});

view.addEventListener("keydown", (event) => {
  if (event.target !== view) return;
  const distance = 55;
  const move = {
    ArrowLeft: [distance, 0],
    ArrowRight: [-distance, 0],
    ArrowUp: [0, distance],
    ArrowDown: [0, -distance],
  }[event.key];
  if (move && zoom > 0) {
    event.preventDefault();
    x += move[0];
    y += move[1];
    renderMap();
  } else if (event.key === "+" || event.key === "=" || event.key === "-") {
    event.preventDefault();
    changeZoom(zoom + (event.key === "-" ? -1 : 1));
  }
});

addEventListener("hashchange", () => showStop(currentStop()));
new ResizeObserver(renderMap).observe(view);

controls.hidden = false;
showStop(currentStop());
renderMap();
