// ===== Cover open =====
const cover = document.getElementById("cover");
const invite = document.getElementById("invite");
const openBtn = document.getElementById("openBtn");
const arrowBtn = document.getElementById("arrowBtn");

let opened = false;

function openInvite() {
  if (opened) return;
  opened = true;

  cover.classList.add("opening");

  // ✅ start music on the SAME tap (best chance on iPhone)
  const audio = document.getElementById("song");
  if (audio) {
    audio.volume = 0.8;
    audio.play().catch(() => {
      // if it fails, it will still work when they press play button later
    });
  }

  setTimeout(() => {
    cover.style.display = "none";
    invite.classList.remove("is-hidden");
    document.body.classList.remove("lock-scroll");
    window.scrollTo(0, 0);
  }, 700);
}

openBtn.addEventListener("click", openInvite);
arrowBtn.addEventListener("click", openInvite);


// ===== Music player =====
const audio = document.getElementById("song");
const playBtn = document.getElementById("playBtn");
const seek = document.getElementById("seek");

if (audio && playBtn && seek) {
  playBtn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        playBtn.textContent = "❚❚";
      } catch (e) {
        console.log("Audio play blocked or file missing:", e);
      }
    } else {
      audio.pause();
      playBtn.textContent = "▶";
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    seek.value = String((audio.currentTime / audio.duration) * 100);
  });

  seek.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  });

  audio.addEventListener("ended", () => {
    playBtn.textContent = "▶";
    seek.value = "0";
  });

  // Debug: log if mp3 fails to load
  audio.addEventListener("error", () => {
    console.log("Audio error. Check filename/path: ./song.mp3");
  });
}
// ===== Countdown (July 18, 2026) =====
// Change the time if you want (example: 7:00 PM local time)
const PARTY_DATE = new Date("2026-07-18T19:00:00");

function pad2(n){ return String(n).padStart(2, "0"); }

function updateCountdown(){
  const root = document.getElementById("countdown");
  if(!root) return;

  const now = new Date();
  let diff = PARTY_DATE.getTime() - now.getTime();
  if (diff < 0) diff = 0;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  root.querySelector("[data-days]").textContent = pad2(days);
  root.querySelector("[data-hours]").textContent = pad2(hours);
  root.querySelector("[data-minutes]").textContent = pad2(minutes);
  root.querySelector("[data-seconds]").textContent = pad2(seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);
