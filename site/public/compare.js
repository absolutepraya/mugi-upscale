// Before and after comparisons. Drag anywhere on the image, or focus the handle and use the
// arrow keys, Page Up, Page Down, Home and End. Without this script each one stays split at 50%.
for (const compare of document.querySelectorAll("[data-compare]")) {
  const handle = compare.querySelector(".handle");
  // "idle", "pending" (a finger is down but has not shown a direction yet) or "dragging".
  let state = "idle";
  let startX = 0;
  let startY = 0;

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
    if (!event.isPrimary || event.button !== 0 || event.target.closest("a, button, summary"))
      return;
    startX = event.clientX;
    startY = event.clientY;
    if (event.pointerType === "mouse") {
      state = "dragging";
      container.setPointerCapture(event.pointerId);
      fromPointer(event);
    } else {
      // A touch may be the start of a scroll. CSS lets the browser take vertical swipes
      // (touch-action: pan-y), so only a sideways move or a tap moves the divider.
      state = "pending";
    }
  });
  container.addEventListener("pointermove", (event) => {
    if (state === "pending") {
      const dx = Math.abs(event.clientX - startX);
      const dy = Math.abs(event.clientY - startY);
      if (dx > 6 && dx > dy) state = "dragging";
    }
    if (state === "dragging") fromPointer(event);
  });
  container.addEventListener("pointerup", (event) => {
    // A tap without movement jumps the divider to where the finger lifted.
    if (state === "pending") fromPointer(event);
    state = "idle";
  });
  container.addEventListener("pointercancel", () => {
    state = "idle";
  });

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
