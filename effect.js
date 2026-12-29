const phone = document.querySelector("main");
const albums = await fetch("./albums.json").then((r) => r.json());
const items = [...albums, ...albums, ...albums, ...albums];
phone.innerHTML +=
  '<div class="sphere"></div><button class="expand" aria-label="Toggle globe">Globe</button><article><button aria-label="Back to globe">⌄</button><img/><h2></h2><p></p><a target="_blank" rel="noopener noreferrer">View album ↗</a></article>';
const panel = phone.querySelector("article"),
  sphere = phone.querySelector(".sphere");
let yaw = 0,
  pitch = 0,
  zoom = 1,
  goal = 1,
  grab = null,
  dx = 0.001,
  dy = 0,
  moved = false,
  burst = 0,
  selected = null;
const stars = items.map((album, i) => {
  const y = 1 - (2 * (i + 0.5)) / items.length,
    r = Math.sqrt(1 - y * y),
    a = i * 2.399963;
  const el = document.createElement("button");
  el.setAttribute("aria-label", album.artist + " · " + album.title);
  el.style.background =
    "linear-gradient(130deg,hsl(" +
    i * 73 +
    " 43% 46%),hsl(" +
    i * 82 +
    " 48% 13%))";
  const image = new Image();
  image.alt = "";
  image.referrerPolicy = "no-referrer";
  image.onerror = () => image.remove();
  image.src = album.image;
  el.textContent = album.artist.slice(0, 1);
  el.append(image);
  sphere.append(el);
  el.onclick = () => {
    if (moved) return;
    if (goal > 0.5) {
      selected = album;
      goal = 0.38;
      burst = performance.now();
      return;
    }
    open(album);
  };
  return { el, x: r * Math.cos(a), y, z: r * Math.sin(a) };
});
function open(album) {
  panel.querySelector("img").src = album.image;
  panel.querySelector("h2").textContent = album.title;
  panel.querySelector("p").textContent = album.artist;
  panel.querySelector("a").href = album.url;
  panel.classList.add("shown");
}
panel.querySelector("button").onclick = () => {
  panel.classList.remove("shown");
  goal = 1;
};
phone.querySelector(".expand").onclick = () => (goal = goal > 0.5 ? 0.38 : 1);
sphere.onpointerdown = (e) => {
  grab = { x: e.clientX, y: e.clientY };
  moved = false;
  e.target.setPointerCapture(e.pointerId);
  dx = dy = 0;
};
sphere.onpointermove = (e) => {
  if (!grab) return;
  const u = e.clientX - grab.x,
    v = e.clientY - grab.y;
  if (Math.hypot(u, v) > 2) moved = true;
  dx = u * 0.005;
  dy = v * 0.005;
  yaw += dx;
  pitch += dy;
  grab = { x: e.clientX, y: e.clientY };
};
sphere.onpointerup = sphere.onpointercancel = () => (grab = null);
sphere.onwheel = (e) => {
  e.preventDefault();
  goal = Math.max(0.38, Math.min(1, goal - e.deltaY * 0.002));
};
let prev = 0;
function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min(2, (now - prev) / 16.67);
  prev = now;
  if (panel.classList.contains("shown")) return;
  if (!grab) {
    yaw += dx * dt;
    pitch += dy * dt;
    dx += (0.0017 - dx) * 0.052 * dt;
    dy *= Math.pow(0.95, dt);
  }
  zoom += (goal - zoom) * 0.08 * dt;
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  let closest = -1,
    current;
  for (const { x, y, z, el } of stars) {
    const X = x * cy + z * sy,
      Z = z * cy - x * sy,
      Y = y * cp + Z * sp,
      D = Z * cp - y * sp;
    if (D > closest) {
      closest = D;
      current = el;
    }
    const perspective = 1 / (1.32 - D * 0.32),
      radius = zoom * 166 * perspective;
    const size =
      (0.31 + (1.36 * Math.max(0, D) ** 12 * (zoom - 0.38)) / 0.62) *
      perspective;
    el.style.transform =
      "translate(" +
      X * radius +
      "cqw," +
      Y * radius +
      "cqw) scale(" +
      size +
      ")";
    el.style.borderRadius = zoom < 0.52 ? "16%" : "50%";
    el.style.zIndex = String(Math.round(100 + D * 99));
    el.style.opacity = String(0.18 + 0.82 * Math.max(0, D));
    el.tabIndex = D > 0.94 ? 0 : -1;
  }
  const label = phone.querySelector(".expand");
  const name =
    zoom < 0.55
      ? "Explore"
      : current.getAttribute("aria-label").split(" · ")[0].split(",")[0];
  if (label.textContent !== name) label.textContent = name;
  if (selected && now - burst > 1150) {
    if (!moved && !grab && goal < 0.5) open(selected);
    selected = null;
  }
}
requestAnimationFrame(draw);
