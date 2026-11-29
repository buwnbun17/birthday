/* ===== PESAN KECIL SAAT BALON PECAH (edit sesukamu) ===== */
const POP_MESSAGES = [
  "Semoga sehat selalu ♡",
  "Semoga semua mimpimu terwujud ✨",
  "Kamu luar biasa",
  "Semoga hari-harimu penuh tawa",
  "Terima kasih sudah ada ♡",
  "Bahagia terus, ya!"
];
const COLORS = ["#D8A0A8", "#B76E79", "#FFFFFF", "#800020", "#E8C4C9"];
const BALLOON_COLORS = ["#800020", "#B76E79", "#D8A0A8", "#FFFFFF"];

/* ===== AUDIO ===== */
const bgm = document.getElementById("bgm");
const sounds = {
  pop: document.getElementById("sfx-pop"),
  candle: document.getElementById("sfx-candle"),
  surprise: document.getElementById("sfx-surprise")
};
const musicBtn = document.getElementById("musicBtn");
const muteBtn = document.getElementById("muteBtn");
const vol = document.getElementById("vol");
let muted = false, resumeAfterVideo = false;
bgm.volume = 0.5;

function sfx(name) {
  const a = sounds[name];
  if (!a || muted) return;
  try { a.volume = 0.7; a.currentTime = 0; a.play().catch(() => {}); } catch (e) {}
}
function updateMusicUI() { musicBtn.textContent = bgm.paused ? "▶" : "❚❚"; }
function playMusic() { bgm.play().then(updateMusicUI).catch(updateMusicUI); }
musicBtn.addEventListener("click", () => { bgm.paused ? playMusic() : (bgm.pause(), updateMusicUI()); });
muteBtn.addEventListener("click", () => {
  muted = !muted; bgm.muted = muted;
  muteBtn.textContent = muted ? "🔇" : "🔊";
});
vol.addEventListener("input", () => { bgm.volume = Number(vol.value); }); // catatan: iPhone mengabaikan pengaturan volume, gunakan tombol volume HP
bgm.addEventListener("play", updateMusicUI);
bgm.addEventListener("pause", updateMusicUI);

// musik dijeda otomatis saat video kenangan diputar, lalu lanjut lagi
const video = document.getElementById("memVideo");
video.addEventListener("play", () => { resumeAfterVideo = !bgm.paused; bgm.pause(); });
video.addEventListener("pause", () => { if (resumeAfterVideo) playMusic(); resumeAfterVideo = false; });
video.addEventListener("ended", () => { if (resumeAfterVideo) playMusic(); resumeAfterVideo = false; });

/* ===== NAVIGASI HALAMAN ===== */
const VIEWS = ["intro", "home", "memories"];
function activate(id) {
  document.querySelectorAll(".view").forEach(v => { v.classList.remove("leaving"); v.classList.toggle("active", v.id === id); });
  document.body.classList.toggle("on-intro", id === "intro");
  window.scrollTo({ top: 0 });
}
function show(id) {
  activate(id);
  if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  if (id === "memories") confettiBurst(innerWidth / 2, innerHeight / 3);
}
document.querySelectorAll("[data-go]").forEach(b =>
  b.addEventListener("click", () => { if (b.dataset.sfx) sfx(b.dataset.sfx); show(b.dataset.go); }));
window.addEventListener("popstate", () => {
  const h = location.hash.slice(1);
  activate(VIEWS.includes(h) ? h : "intro");
});

/* ===== HALAMAN PEMBUKA ===== */
document.getElementById("introBtn").addEventListener("click", () => {
  sfx("surprise");
  playMusic(); // musik mulai setelah pengguna menekan tombol (aturan browser HP)
  confettiBurst(innerWidth / 2, innerHeight / 2, 70);
  document.getElementById("intro").classList.add("leaving");
  setTimeout(() => show("home"), 600);
});
const sp = document.getElementById("sparkles");
for (let i = 0; i < 24; i++) {
  const s = document.createElement("span"), z = 2 + Math.random() * 3;
  s.className = "sparkle";
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${z}px;height:${z}px;animation-delay:${Math.random() * 4}s`;
  sp.appendChild(s);
}

/* ===== CONFETTI (ringan, berhenti sendiri) ===== */
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let pieces = [], running = false;
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
resize(); addEventListener("resize", resize);

function confettiBurst(x, y, n = 60) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 6;
    pieces.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4,
      size: 5 + Math.random() * 6, rot: Math.random() * 6, vr: Math.random() * .3 - .15,
      color: COLORS[(Math.random() * COLORS.length) | 0], life: 110
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter(p => p.life > 0);
  for (const p of pieces) {
    p.vy += .18; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
  }
  if (pieces.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

/* ===== TOAST ===== */
const toast = document.getElementById("toast");
let toastTimer;
function say(msg) {
  toast.textContent = msg; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ===== BALON ===== */
const layer = document.getElementById("balloons");
function spawnBalloon(delay = 0) {
  const b = document.createElement("div");
  b.className = "balloon";
  b.style.left = Math.random() * 88 + "vw";
  b.style.background = BALLOON_COLORS[(Math.random() * BALLOON_COLORS.length) | 0];
  b.style.setProperty("--sway", (Math.random() * 60 - 30) + "px");
  b.style.animationDuration = 22 + Math.random() * 14 + "s";
  b.style.animationDelay = delay + "s";
  b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    b.classList.add("pop");
    sfx("pop");
    confettiBurst(r.left + r.width / 2, r.top + r.height / 2, 30);
    say(POP_MESSAGES[(Math.random() * POP_MESSAGES.length) | 0]);
    setTimeout(() => b.remove(), 250);
    spawnBalloon(3);
  });
  b.addEventListener("animationend", e => { if (e.animationName === "rise") { b.remove(); spawnBalloon(); } });
  layer.appendChild(b);
}
for (let i = 0; i < 5; i++) spawnBalloon(i * 3);

/* ===== KUE ===== */
const cake = document.getElementById("cake");
const blowBtn = document.getElementById("blowBtn");
const wishMsg = document.getElementById("wishMsg");
blowBtn.addEventListener("click", () => {
  const out = cake.classList.toggle("out");
  if (out) {
    sfx("candle");
    wishMsg.textContent = "Make a wish! ✨";
    blowBtn.textContent = "Light the Candles Again";
    const r = cake.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top, 50);
  } else {
    wishMsg.textContent = "Tekan tombol untuk meniup lilin";
    blowBtn.textContent = "Blow the Candles";
  }
});
// class "out" dipasang di SVG, pesan berada tepat setelahnya (lihat CSS ".out + .wishmsg")

/* ===== KEJUTAN ===== */

/* ===== KEJUTAN KEDUA + VIDEO ===== */
const secret = document.getElementById("secret");
const giftBtn = document.getElementById("giftBtn");
const surpriseVideo = document.getElementById("surpriseVideo");

giftBtn.addEventListener("click", () => {
  const open = secret.classList.toggle("open");

  secret.setAttribute("aria-hidden", !open);

  giftBtn.textContent = open
    ? "Close"
    : "Open";

  if (open) {
    sfx("surprise");

    const r = giftBtn.getBoundingClientRect();
    confettiBurst(
      r.left + r.width / 2,
      r.top,
      60
    );

  } else {
    // Hentikan video ketika kejutan ditutup
    surpriseVideo.pause();
    surpriseVideo.currentTime = 0;
  }
});

// Musik berhenti sementara saat video kedua diputar
surpriseVideo.addEventListener("play", () => {
  resumeAfterVideo = !bgm.paused;
  bgm.pause();
});

surpriseVideo.addEventListener("pause", () => {
  if (resumeAfterVideo) playMusic();
  resumeAfterVideo = false;
});

surpriseVideo.addEventListener("ended", () => {
  if (resumeAfterVideo) playMusic();
  resumeAfterVideo = false;
});


/* ===== URL LANGSUNG KE HALAMAN TERTENTU ===== */
const startHash = location.hash.slice(1);
if (startHash === "home" || startHash === "memories") activate(startHash);
