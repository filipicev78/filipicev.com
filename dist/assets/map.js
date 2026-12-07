const atlas = document.querySelector("[data-atlas]");
const controls = [...atlas.querySelectorAll("[data-stop]")];
const details = [...atlas.querySelectorAll(".stop-detail")];
const peek = atlas.querySelector(".map-peek");
const status = document.querySelector("[data-stop-status]");
let selected = null;

function showStop(stop) {
  atlas.dataset.active = stop;
  for (const control of controls) {
    if (control.dataset.stop === stop) {
      control.setAttribute("aria-current", "location");
    } else {
      control.removeAttribute("aria-current");
    }
  }
  for (const detail of details) {
    detail.hidden = detail.id !== `stop-${stop}`;
  }
}

function showPeek(stop) {
  const detail = document.getElementById(`stop-${stop}`);
  const title = document.createElement("strong");
  title.textContent = detail.querySelector("h3").textContent;
  peek.replaceChildren(title, detail.querySelector(".tags").cloneNode(true));
  peek.hidden = false;
}

function stopFromHash() {
  const match = details.find((detail) => `#${detail.id}` === location.hash);
  return match ? match.id.slice(5) : "kirkland";
}

for (const control of controls) {
  const stop = control.dataset.stop;
  const onMap = control.classList.contains("map-pin");
  const preview = () => {
    showStop(stop);
    if (onMap) showPeek(stop);
  };

  control.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") preview();
  });
  control.addEventListener("focus", preview);
  if (onMap) {
    control.addEventListener("pointerleave", () => { peek.hidden = true; });
    control.addEventListener("blur", () => { peek.hidden = true; });
  }
  control.addEventListener("click", (event) => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selected = stop;
    history.replaceState(null, "", `#stop-${stop}`);
    showStop(stop);
    const detail = document.getElementById(`stop-${stop}`);
    status.textContent = `Showing ${detail.querySelector("h3").textContent}.`;
    if (onMap && event.pointerType === "touch") detail.scrollIntoView({block: "nearest"});
  });
}

atlas.addEventListener("pointerleave", () => {
  const focusedStop = document.activeElement.closest("[data-stop]");
  if (focusedStop && atlas.contains(focusedStop)) {
    showStop(focusedStop.dataset.stop);
  } else if (!atlas.querySelector(".stop-details").contains(document.activeElement)) {
    showStop(selected);
  }
});

addEventListener("hashchange", () => {
  selected = stopFromHash();
  showStop(selected);
});

selected = stopFromHash();
showStop(selected);
