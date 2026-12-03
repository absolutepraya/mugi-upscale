// Before and after comparisons. Drag anywhere on the image, or focus the handle and use the
// arrow keys, Page Up, Page Down, Home and End. Without this script each one stays split at 50%.
for (const compare of document.querySelectorAll("[data-compare]")) {
  const handle = compare.querySelector(".handle");
  let dragging = false;

  const set = (percent) => {
    const value = Math.round(Math.min(100, Math.max(0, percent)) * 10) / 10;
    compare.style.setProperty("--pos", `${value}%`);
    handle.setAttribute("aria-valuenow", String(Math.round(value)));
    handle.setAttribute("aria-valuetext", `${Math.round(value)}% original`);
  };
  const fromPointer = (event) => {
    const box = compare.getBoundingClientRect();
    set(((event.clientX - box.left) / box.width) * 100);
  };
  const current = () => Number(handle.getAttribute("aria-valuenow"));

  // Links and buttons that sit on top of a comparison, as in the hero, keep their own clicks.
  // The hero is taller than the copy over it, so the region around the text can still be dragged.
  const container = compare.closest(".hero") ?? compare;
  container.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a, button, summary")) return;
    dragging = true;
    container.setPointerCapture(event.pointerId);
    fromPointer(event);
  });
  container.addEventListener("pointermove", (event) => {
    if (dragging) fromPointer(event);
  });
  const stop = () => {
    dragging = false;
  };
  container.addEventListener("pointerup", stop);
  container.addEventListener("pointercancel", stop);

  handle.addEventListener("keydown", (event) => {
    const steps = {
      ArrowLeft: -2,
      ArrowDown: -2,
      ArrowRight: 2,
      ArrowUp: 2,
      PageDown: -10,
      PageUp: 10,
    };
    if (event.key in steps) set(current() + steps[event.key]);
    else if (event.key === "Home") set(0);
    else if (event.key === "End") set(100);
    else return;
    event.preventDefault();
  });
}
