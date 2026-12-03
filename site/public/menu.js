// Closes the small-screen menu after a link is chosen, on Escape, or on a tap outside it.
// The menu is a <details>, so it already opens and closes without this script.
const menu = document.querySelector("details.menu");
if (menu) {
  const close = () => menu.removeAttribute("open");
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      close();
      menu.querySelector("summary").focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (menu.open && !menu.contains(event.target)) close();
  });
}
