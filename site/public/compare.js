// Before and after sliders. Each range input moves the divider by setting --pos on its container.
// Without this script the comparison stays split at 50%.
for (const compare of document.querySelectorAll("[data-compare]")) {
  const input = compare.querySelector("input");
  const update = () => compare.style.setProperty("--pos", `${input.value}%`);
  input.addEventListener("input", update);
  update();
}
