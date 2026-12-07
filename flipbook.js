(() => {
"use strict";
const $ = s => document.querySelector(s);
const S = { i: 0, play: false, boom: false, dir: 1, speed: 1, acc: 0, last: 0, page: 0, imgs: [], urls: [] };
const BASE = 125; // ms per frame pada kecepatan 1x (8 fps)
const cv = $("#cv"), ctx = cv.getContext("2d");

/* ---------- Data frame ---------- */
function demoFrames() {
  const c = document.createElement("canvas"); c.width = 640; c.height = 480;
  const g = c.getContext("2d"), out = [];
  for (let k = 0; k < 16; k++) {
    const t = k / 15;
    g.fillStyle = "#1d1a33"; g.fillRect(0, 0, 640, 480);
    g.fillStyle = "#6C4DF5"; g.beginPath();
    g.arc(110 + t * 420, 340 - Math.sin(t * Math.PI) * 230, 48, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = "700 28px system-ui"; g.fillText("Frame " + (k + 1), 24, 48);
    out.push(c.toDataURL("image/jpeg", 0.82));
  }
  return out;
}
// Dipanggil dari aplikasi utama: PeekAFlipbook.load(state.frames)
function load(urls) {
  if (!urls || !urls.length) return;
  S.urls = urls;
  Promise.all(urls.map(u => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = u; })))
    .then(a => { S.imgs = a; cv.width = a[0].naturalWidth; cv.height = a[0].naturalHeight; build(); show(0); buildBook(); });
}

/* ---------- Pemutar: tampilkan frame ke-N ---------- */
function show(n) {
  const N = S.imgs.length; if (!N) return;
  S.i = Math.max(0, Math.min(N - 1, n));
  ctx.drawImage(S.imgs[S.i], 0, 0, cv.width, cv.height);
  $("#badge").textContent = (S.i + 1) + "/" + N;
  $("#scrub").value = S.i;
  document.querySelectorAll("#thumbs button").forEach((b, k) => b.toggleAttribute("aria-current", k === S.i) || (k === S.i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
}
function build() {
  const N = S.imgs.length, th = $("#thumbs"); th.innerHTML = "";
  $("#scrub").max = N - 1;
  S.urls.forEach((u, k) => {
    const b = document.createElement("button");
    b.style.backgroundImage = "url(" + u + ")"; b.setAttribute("aria-label", "Frame " + (k + 1));
    b.onclick = () => { stop(); show(k); }; th.append(b);
  });
}

/* ---------- Playback + boomerang + kecepatan ---------- */
function advance() {
  const N = S.imgs.length; if (N < 2) return;
  let n = S.i + S.dir;
  if (S.boom) { if (n >= N) { S.dir = -1; n = N - 2; } else if (n < 0) { S.dir = 1; n = 1; } }
  else { S.dir = 1; n = (n + N) % N; }
  show(n);
}
function tick(t) {
  if (!S.play) return;
  S.acc += t - S.last; S.last = t;
  const step = BASE / S.speed;
  while (S.acc >= step) { S.acc -= step; advance(); }
  requestAnimationFrame(tick);
}
function start() { S.play = true; S.acc = 0; S.last = performance.now(); $("#play").textContent = "Berhenti"; requestAnimationFrame(tick); }
function stop() { S.play = false; $("#play").textContent = "Putar"; }
$("#play").onclick = () => S.play ? stop() : start();
$("#boom").onclick = e => { S.boom = !S.boom; S.dir = 1; e.currentTarget.setAttribute("aria-pressed", S.boom); };
$("#spd").oninput = e => { S.speed = +e.target.value; $("#spdOut").textContent = S.speed.toFixed(1).replace(".0", "") + "×"; };
$("#scrub").oninput = e => { stop(); show(+e.target.value); };

/* ---------- Scrubbing: posisi kursor/sentuhan menentukan frame ---------- */
let dragging = false;
const frameAt = e => { const r = cv.getBoundingClientRect(); return Math.floor(Math.min(0.9999, Math.max(0, (e.clientX - r.left) / r.width)) * S.imgs.length); };
cv.addEventListener("pointerdown", e => { dragging = true; cv.setPointerCapture(e.pointerId); stop(); show(frameAt(e)); });
cv.addEventListener("pointermove", e => { if (dragging) show(frameAt(e)); });
["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { dragging = false; }));
cv.tabIndex = 0;
cv.addEventListener("keydown", e => { if (e.key === "ArrowRight") { stop(); show(S.i + 1); } if (e.key === "ArrowLeft") { stop(); show(S.i - 1); } });

/* ---------- Balik halaman 3D (CSS sendiri) ---------- */
function face(f, side) {
  const d = document.createElement("div"); d.className = "face " + side;
  if (f.cover) { d.classList.add("cover"); d.innerHTML = "<b>PEEKAFLIP</b><p id=\"capText\"></p>"; }
  else if (f.end) { d.classList.add("end"); d.textContent = "Selesai"; }
  else if (f.u) d.style.backgroundImage = "url(" + f.u + ")";
  return d;
}
function buildBook() {
  const bk = $("#book"); bk.innerHTML = "";
  const faces = [{ cover: 1 }, ...S.urls.map(u => ({ u })), { end: 1 }];
  if (faces.length % 2) faces.splice(faces.length - 1, 0, {});
  for (let k = 0; k < faces.length; k += 2) {
    const l = document.createElement("div"); l.className = "leaf";
    l.append(face(faces[k], "front"), face(faces[k + 1], "back")); bk.append(l);
  }
  S.page = 0; setCaption($("#cap").value); setBook(0);
}
function setBook(p) {
  const L = [...$("#book").children]; if (!L.length) return;
  S.page = Math.max(0, Math.min(L.length, p));
  L.forEach((l, k) => { const f = k < S.page; l.classList.toggle("flipped", f); l.style.zIndex = f ? k + 1 : 100 - k; });
  $("#bookwrap").style.transform = S.page === 0 ? "translateX(-25%)" : S.page === L.length ? "translateX(25%)" : "none";
  $("#pg").textContent = S.page === 0 ? "Sampul" : S.page === L.length ? "Akhir" : "Lembar " + S.page + "/" + (L.length - 1);
}
$("#next").onclick = () => setBook(S.page + 1);
$("#prev").onclick = () => setBook(S.page - 1);
// Sentuhan & mouse (pointer events): geser = balik halaman, ketuk sisi kanan/kiri
const st = $("#stage"); let x0 = null;
st.addEventListener("pointerdown", e => { x0 = e.clientX; });
st.addEventListener("pointerup", e => {
  if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
  if (dx < -40) setBook(S.page + 1); else if (dx > 40) setBook(S.page - 1);
  else if (Math.abs(dx) < 10) { const r = st.getBoundingClientRect(); setBook(e.clientX > r.left + r.width / 2 ? S.page + 1 : S.page - 1); }
});
st.addEventListener("pointercancel", () => { x0 = null; });

/* ---------- Caption Unicode di sampul ---------- */
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const graphemes = s => seg ? [...seg.segment(s)].map(x => x.segment) : Array.from(s);
function setCaption(v) {
  const g = graphemes(v.normalize("NFC")).slice(0, 40), t = g.join("");
  const el = $("#capText"); if (el) el.textContent = t;
  $("#capN").textContent = g.length + "/40"; return t;
}
$("#cap").addEventListener("input", e => { const t = setCaption(e.target.value); if (t !== e.target.value) e.target.value = t; });

/* ---------- Tab ---------- */
function tab(b) {
  const isP = b === "P"; stop();
  $("#viewP").hidden = !isP; $("#viewB").hidden = isP;
  $("#tabP").setAttribute("aria-selected", isP); $("#tabB").setAttribute("aria-selected", !isP);
}
$("#tabP").onclick = () => tab("P"); $("#tabB").onclick = () => tab("B");

window.PeekAFlipbook = { load };
load(demoFrames()); // data contoh bila dibuka mandiri; ganti lewat PeekAFlipbook.load(state.frames)
})();
