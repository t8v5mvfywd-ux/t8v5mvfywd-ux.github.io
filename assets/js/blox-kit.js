/* =========================================================
   BloxABC · small shared kit for the newer games
   (Mystery Box, Count with Coco).
   Vanilla JS, no dependencies, no tracking, no microphone.
   Sound: Web Speech API (speechSynthesis) + tiny WebAudio chimes.
   ========================================================= */
(function () {
  "use strict";

  var soundOn = true;

  /* ---------- audio ---------- */
  var audioCtx = null;
  function ctx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, start, len, type, vol) {
    var ac = ctx();
    if (!ac) return;
    var t = ac.currentTime + start;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }

  // kind: "up" (right), "down" (try again), "pop" (tap), "dingdong" (sign-off)
  function chime(kind) {
    if (!soundOn) return;
    if (kind === "down") { tone(520, 0, 0.26, "sine", 0.1); tone(390, 0.14, 0.26, "sine", 0.1); return; }
    if (kind === "pop") { tone(880, 0, 0.12, "triangle", 0.12); return; }
    if (kind === "dingdong") { tone(784, 0, 0.35, "sine", 0.14); tone(523, 0.3, 0.5, "sine", 0.14); return; }
    tone(660, 0, 0.22, "triangle", 0.16); tone(990, 0.11, 0.22, "triangle", 0.16);
  }

  var voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var voices = window.speechSynthesis.getVoices() || [];
    var prefs = ["en-US", "en-GB", "en-AU", "en"];
    for (var p = 0; p < prefs.length; p++) {
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].lang && voices[i].lang.replace("_", "-").indexOf(prefs[p]) === 0) {
          voice = voices[i];
          return;
        }
      }
    }
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // say("Hi") or say(["What's in the box?", "Listen!"]) — lines play in order.
  function say(lines) {
    if (!soundOn || !("speechSynthesis" in window)) return;
    if (!Array.isArray(lines)) lines = [lines];
    try {
      window.speechSynthesis.cancel();
      lines.forEach(function (text) {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = 0.8;
        u.pitch = 1.15;
        u.volume = 1;
        if (voice) u.voice = voice;
        window.speechSynthesis.speak(u);
      });
    } catch (e) { /* speech is a bonus, never a blocker */ }
  }

  // iOS/Safari only allow audio that starts from a tap.
  function primeAudio() {
    ctx();
    if ("speechSynthesis" in window) {
      try {
        var u = new SpeechSynthesisUtterance(" ");
        u.volume = 0;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, primeAudio, { once: true, passive: true });
  });

  /* ---------- helpers ---------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // restart a one-shot CSS animation class
  function replay(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms || 700);
  }

  function cheer(name) {
    var el = document.querySelector('.chorus .actor[data-actor="' + name + '"]');
    replay(el, "cheer", 700);
  }

  var COLORS = ["#ff6b6b", "#4e7cf6", "#ffc93c", "#9b7bf0", "#35bfa0", "#f272a1"];
  function confetti(el) {
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.innerHTML = "";
    for (var i = 0; i < 60; i++) {
      var piece = document.createElement("i");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = COLORS[i % COLORS.length];
      piece.style.animationDuration = (1.6 + Math.random() * 1.8) + "s";
      piece.style.animationDelay = (Math.random() * 0.6) + "s";
      piece.style.transform = "rotate(" + Math.random() * 180 + "deg)";
      el.appendChild(piece);
    }
    setTimeout(function () { el.innerHTML = ""; }, 4200);
  }

  function bubble(el, big, small) {
    if (!el) return;
    el.innerHTML = '<span class="word-big">' + big + '</span>' + (small ? '<small>' + small + '</small>' : "");
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
  }

  // Wires the 🔊 button in the top bar.
  function bindSoundButton(btn) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      soundOn = !soundOn;
      btn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      btn.textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off";
      if (!soundOn) stopSpeech();
    });
  }

  window.BloxKit = {
    chime: chime,
    say: say,
    stopSpeech: stopSpeech,
    shuffle: shuffle,
    replay: replay,
    cheer: cheer,
    confetti: confetti,
    bubble: bubble,
    bindSoundButton: bindSoundButton
  };
})();
