const SLIDE_COUNT = 10;     // images/01 to images/10
const SECONDS_PER_SLIDE = 6;

const stage = document.getElementById("slides");
const pauseButton = document.getElementById("pause");
const slides = [stage.querySelector(".slide")];
let current = 0;
let timer;
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Each photo is loaded one slide ahead, so the page opens with a single image.
function load(index) {
  if (slides[index]) return slides[index];
  const name = `images/${String(index + 1).padStart(2, "0")}`;
  const img = new Image();
  img.className = "slide";
  img.alt = "";
  img.sizes = "max(100vw, 150vh)";
  img.srcset = `${name}-1200.jpg 1200w, ${name}-2400.jpg 2400w`;
  img.src = `${name}-2400.jpg`;
  stage.append(img);
  return (slides[index] = img);
}

async function advance() {
  const next = (current + 1) % SLIDE_COUNT;
  const img = load(next);
  const ready = await img.decode().then(() => true, () => false);
  if (paused || document.hidden) return;
  if (ready) {
    slides[current].classList.remove("is-active");
    img.classList.add("is-active");
  }
  // A photo that fails to load is skipped; the visible one stays up.
  if (!ready) slides[next] = slides[current];
  current = next;
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (paused || document.hidden) return;
  load((current + 1) % SLIDE_COUNT);
  timer = setTimeout(advance, SECONDS_PER_SLIDE * 1000);
}

function updateButton() {
  pauseButton.textContent = paused ? "Play" : "Pause";
  pauseButton.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
}

pauseButton.addEventListener("click", () => {
  paused = !paused;
  updateButton();
  schedule();
});
document.addEventListener("visibilitychange", schedule);

const nav = document.getElementById("nav");
const menuButton = document.getElementById("menu-button");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", open);
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

updateButton();
if (document.readyState === "complete") schedule();
else addEventListener("load", schedule);
