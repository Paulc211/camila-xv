// =======================
// Camila XV - script.js
// =======================

// ===== RSVP Web App URL =====
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyefGaoZxQwphWxMKFrzJnV0XxzywVU_3XcF7SKhdPbPRIDEKQT8B3xRc_hi80Gsoww/exec";

// Helpers
function digitsOnly(s) { return String(s || "").replace(/\D/g, ""); }
function hide(el){ el?.classList.add("is-hidden"); }
function show(el){ el?.classList.remove("is-hidden"); }

// ===== Toast =====
function showToast(message, title="¡Confirmado!") {
  const toast = document.getElementById("toast");
  if (!toast) return;

  const t = document.getElementById("toastTitle");
  const m = document.getElementById("toastMsg");
  if (t) t.textContent = title;
  if (m) m.textContent = message;

  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 4200);
}

document.addEventListener("DOMContentLoaded", () => {
  // ===== Cover open =====
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const openBtn = document.getElementById("openBtn");
  const arrowBtn = document.getElementById("arrowBtn");
  const song = document.getElementById("song");

  let opened = false;

  function openInvite() {
    if (opened) return;
    opened = true;

    cover?.classList.add("opening");

    if (song) {
      song.volume = 0.8;
      song.play().catch(() => {});
    }

    setTimeout(() => {
      if (cover) cover.style.display = "none";
      invite?.classList.remove("is-hidden");
      document.body.classList.remove("lock-scroll");
      window.scrollTo(0, 0);
    }, 700);
  }

  openBtn?.addEventListener("click", openInvite);
  arrowBtn?.addEventListener("click", openInvite);

  // ===== Music player =====
  const playBtn = document.getElementById("playBtn");
  const seek = document.getElementById("seek");

  if (song && playBtn && seek) {
    playBtn.addEventListener("click", async () => {
      if (song.paused) {
        try {
          await song.play();
          playBtn.textContent = "❚❚";
        } catch (e) {
          console.log("Audio play blocked or file missing:", e);
        }
      } else {
        song.pause();
        playBtn.textContent = "▶";
      }
    });

    song.addEventListener("timeupdate", () => {
      if (!song.duration) return;
      seek.value = String((song.currentTime / song.duration) * 100);
    });

    seek.addEventListener("input", () => {
      if (!song.duration) return;
      song.currentTime = (Number(seek.value) / 100) * song.duration;
    });

    song.addEventListener("ended", () => {
      playBtn.textContent = "▶";
      seek.value = "0";
    });
  }

  // ===== Countdown =====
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

  // ===== RSVP =====
  const phoneEl = document.getElementById("rsvpPhone");
  const checkBtn = document.getElementById("rsvpCheck");
  const msgEl = document.getElementById("rsvpMsg");

  const step2 = document.getElementById("rsvpStep2");
  const allowedEl = document.getElementById("rsvpAllowed");

  const seatsWrap = document.getElementById("rsvpSeatsWrap");
  const seatsSel = document.getElementById("rsvpSeats");

  const emailEl = document.getElementById("rsvpEmail");
  const submitBtn = document.getElementById("rsvpSubmit");

  let allowedSeats = 0;
  let verifiedPhone = "";
  let isSubmitting = false;

  function setMsg(text) {
    if (msgEl) msgEl.textContent = text || "";
  }

  function resetRSVP() {
    setMsg("");
    allowedSeats = 0;
    verifiedPhone = "";
    isSubmitting = false;

    hide(step2);
    hide(seatsWrap);

    if (phoneEl) phoneEl.value = "";
    if (emailEl) emailEl.value = "";

    document.querySelectorAll('input[name="attend"]').forEach(r => (r.checked = false));
    if (seatsSel) seatsSel.innerHTML = "";
    emailEl?.classList.remove("is-hidden");
  }

  // --- JSONP helper (bypasses CORS for GET)
  function jsonp(url) {
    return new Promise((resolve, reject) => {
      const cb = "cb_" + Math.random().toString(36).slice(2);
      const script = document.createElement("script");

      const cleanup = () => {
        try { delete window[cb]; } catch {}
        script.remove();
      };

      window[cb] = (data) => {
        cleanup();
        resolve(data);
      };

      script.onerror = () => {
        cleanup();
        reject(new Error("JSONP failed"));
      };

      script.src = url + (url.includes("?") ? "&" : "?") + "callback=" + cb;
      document.body.appendChild(script);
    });
  }

  async function verifyPhone() {
    hide(step2);
    hide(seatsWrap);
    setMsg("");

    const phone = digitsOnly(phoneEl?.value);
    if (!phone) {
      setMsg("Ingresa tu número de teléfono.");
      showToast("Ingresa tu número de teléfono.", "Ups");
      return;
    }

    setMsg("Verificando...");
    try {
      const data = await jsonp(`${APPS_SCRIPT_URL}?phone=${encodeURIComponent(phone)}`);

      if (!data || !data.ok) {
        setMsg("No encontramos ese número. Por favor contáctanos.");
        showToast("No encontramos ese número.", "No encontrado");
        return;
      }

      verifiedPhone = String(data.phone || phone);
      allowedSeats = Number(data.allowed || 0);

      if (allowedEl) {
        allowedEl.textContent = `Tu invitación es válida para ${allowedSeats} persona(s).`;
      }

      setMsg("");
      show(step2);
      showToast(`Invitación válida para ${allowedSeats} persona(s).`, "Listo");
    } catch (e) {
      console.log(e);
      setMsg("Error de conexión. Intenta otra vez.");
      showToast("Error de conexión.", "Error");
    }
  }

  function handleAttendChange() {
    const status = document.querySelector('input[name="attend"]:checked')?.value;

    hide(seatsWrap);
    if (seatsSel) seatsSel.innerHTML = "";

    if (status === "NO") {
      emailEl?.classList.add("is-hidden");
      return;
    }

    emailEl?.classList.remove("is-hidden");

    if (status === "YES") {
      if (seatsSel) {
        for (let i = 1; i <= allowedSeats; i++) {
          const opt = document.createElement("option");
          opt.value = String(i);
          opt.textContent = String(i);
          seatsSel.appendChild(opt);
        }
      }
      show(seatsWrap);
    }
  }

  async function submitRSVP() {
    if (isSubmitting) return;

    if (!verifiedPhone || !allowedSeats) {
      showToast("Primero verifica tu teléfono.", "Ups");
      return;
    }

    const status = document.querySelector('input[name="attend"]:checked')?.value;
    if (!status) {
      showToast("Selecciona Sí o No.", "Ups");
      return;
    }

    let seatsUsed = 0;
    let email = "";

    if (status === "YES") {
      seatsUsed = Number(seatsSel?.value || 0);
      if (!Number.isFinite(seatsUsed) || seatsUsed < 1) {
        showToast("Selecciona cuántas personas asistirán.", "Ups");
        return;
      }

      email = (emailEl?.value || "").trim();
      if (!email) {
        showToast("Ingresa tu correo para enviarte confirmación.", "Ups");
        return;
      }
    }

    setMsg("Enviando RSVP...");
    isSubmitting = true;
    submitBtn?.setAttribute("disabled", "true");

    try {
      // Send as FORM data (Apps Script reads e.parameter)
      const form = new URLSearchParams();
      form.set("phone", verifiedPhone);
      form.set("status", status);
      form.set("seatsUsed", String(seatsUsed));
      form.set("email", email);

      // 1) Try normal POST first (best, lets us read errors)
      try {
        const res = await fetch(APPS_SCRIPT_URL, { method: "POST", body: form });
        const text = await res.text();
        const data = JSON.parse(text);

        if (!data.ok) {
          const err = data.error || "No se pudo enviar RSVP.";
          setMsg(err);
          showToast(err, "Ups");
          isSubmitting = false;
          submitBtn?.removeAttribute("disabled");
          return;
        }
      } catch (corsOrJsonErr) {
        // 2) Fallback: no-cors (we can't read response, but request will go through)
        await fetch(APPS_SCRIPT_URL, { method: "POST", mode: "no-cors", body: form });
      }

      setMsg("");

      if (status === "YES") {
        showToast(
          `¡Listo! Registramos ${seatsUsed} persona(s). Revisa tu correo (puede tardar 1-2 min).`,
          "¡Confirmado!"
        );
      } else {
        showToast("Gracias por avisar.", "Recibido");
      }

      resetRSVP();
    } catch (e) {
      console.log(e);
      setMsg("Error de conexión. Intenta otra vez.");
      showToast("Error de conexión.", "Error");
      isSubmitting = false;
      submitBtn?.removeAttribute("disabled");
    }
  }

  checkBtn?.addEventListener("click", verifyPhone);
  document.querySelectorAll('input[name="attend"]').forEach(r => {
    r.addEventListener("change", handleAttendChange);
  });
  submitBtn?.addEventListener("click", submitRSVP);
});
