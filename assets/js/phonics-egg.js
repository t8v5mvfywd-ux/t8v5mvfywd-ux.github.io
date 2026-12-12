/* =========================================================
   BloxABC · Phonics Egg Hunt — game logic
   Vanilla JS, no dependencies, no tracking.
   Sound: Web Speech API (speechSynthesis) + tiny WebAudio chime.
   ========================================================= */
(function () {
  "use strict";

  // Two baskets of six eggs. Words match the Phonics Egg videos (#1 ABC, #2 DEF, #3 GHI, #4 JKL).
  var SETS = [
    { id: "a-f", label: "A–F", items: [
      { letter: "A", word: "apple",  gloss: "사과",   icon: "🍎", color: "#ff6b6b", soft: "#ffe9e6", actor: "Bibo" },
      { letter: "B", word: "ball",   gloss: "공",     icon: "⚽", color: "#4e7cf6", soft: "#e8efff", actor: "Bobi" },
      { letter: "C", word: "cat",    gloss: "고양이", icon: "🐱", color: "#f0b000", soft: "#fff5d9", actor: "Coco" },
      { letter: "D", word: "dog",    gloss: "강아지", icon: "🐶", color: "#9b7bf0", soft: "#f0eaff", actor: "Bibo" },
      { letter: "E", word: "egg",    gloss: "달걀",   icon: "🥚", color: "#35bfa0", soft: "#e2f8f0", actor: "Bobi" },
      { letter: "F", word: "frog",   gloss: "개구리", icon: "🐸", color: "#f272a1", soft: "#ffe8f0", actor: "Coco" }
    ] },
    { id: "g-l", label: "G–L", items: [
      { letter: "G", word: "gift",   gloss: "선물",   icon: "🎁", color: "#ff6b6b", soft: "#ffe9e6", actor: "Bibo" },
      { letter: "H", word: "hat",    gloss: "모자",   icon: "🎩", color: "#4e7cf6", soft: "#e8efff", actor: "Coco" },
      { letter: "I", word: "igloo",  gloss: "이글루", icon: "",         color: "#f0b000", soft: "#fff5d9", actor: "Coco" },
      { letter: "J", word: "juice",  gloss: "주스",   icon: "🧃", color: "#9b7bf0", soft: "#f0eaff", actor: "Bobi" },
      { letter: "K", word: "kite",   gloss: "연",     icon: "🪁", color: "#35bfa0", soft: "#e2f8f0", actor: "Bobi" },
      { letter: "L", word: "lion",   gloss: "사자",   icon: "🦁", color: "#f272a1", soft: "#ffe8f0", actor: "Coco" }
    ] }
  ];
  var IGLOO = "<svg viewBox=\"0 0 64 48\" width=\"1.2em\" height=\"0.9em\" role=\"img\" aria-hidden=\"true\"><path d=\"M4 46 A28 28 0 0 1 60 46 Z\" fill=\"#eaf6ff\" stroke=\"#7fb3d9\" stroke-width=\"3\"/><path d=\"M8 34 H56 M14 24 H50 M32 18 V34 M20 34 V46 M44 34 V46 M24 24 V34 M40 24 V34\" stroke=\"#7fb3d9\" stroke-width=\"2\"/><path d=\"M24 46 V40 A8 8 0 0 1 40 40 V46 Z\" fill=\"#35506b\"/></svg>";
  SETS[1].items[2].icon = IGLOO;

  function setFromHash() {
    var h = (location.hash || "").toLowerCase().replace("#", "");
    if (h === "g-l" || h === "ghi" || h === "jkl" || h === "gl") return 1;
    return 0;
  }
  var setIndex = setFromHash();
  var ITEMS = SETS[setIndex].items;

  var grid = document.getElementById("eggGrid");
  var foundEl = document.getElementById("found");
  var dotsEl = document.getElementById("dots");
  var bubble = document.getElementById("bubble");
  var winEl = document.getElementById("win");
  var confettiEl = document.getElementById("confetti");
  var soundBtn = document.getElementById("soundBtn");
  var resetBtn = document.getElementById("resetBtn");
  var winAgain = document.getElementById("winAgain");
  var winNext = document.getElementById("winNext");
  var winLetters = document.getElementById("winLetters");
  var setBtns = document.querySelectorAll("[data-egg-set]");
  var totalEl = document.getElementById("total");

  if (!grid) return;

  var soundOn = true;
  var opened = 0;
  var busy = false;
  var roundId = 0; // bumped on reset so in-flight animations can be abandoned
  var actors = {};
  document.querySelectorAll(".chorus .actor").forEach(function (svg) {
    actors[svg.getAttribute("data-actor")] = svg;
  });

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

  // Small two-note sparkle on open (works even when speech is unavailable).
  function chime() {
    if (!soundOn) return;
    var ac = ctx();
    if (!ac) return;
    var now = ac.currentTime;
    [660, 990].forEach(function (freq, i) {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      var t = now + i * 0.11;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  var voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    var voices = window.speechSynthesis.getVoices() || [];
    var prefs = ["en-GB", "en-US", "en-AU", "en"];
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

  function speak(text) {
    if (!soundOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.82;
      u.pitch = 1.15;
      u.volume = 1;
      if (voice) u.voice = voice;
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech is a bonus, never a blocker */ }
  }

  // Prime audio on the very first interaction (iOS/Safari block audio created later).
  function primeAudio() {
    ctx();
    if ("speechSynthesis" in window) {
      try {
        var u = new SpeechSynthesisUtterance(" ");
        u.volume = 0;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
      document.removeEventListener(ev, primeAudio);
    });
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, primeAudio, { once: true, passive: true });
  });

  /* ---------- build eggs ---------- */
  var eggs = [];
  var dots = [];
  function buildSet() {
    grid.innerHTML = "";
    dotsEl.innerHTML = "";
    eggs = [];
    ITEMS.forEach(function (item, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "egg";
      btn.style.setProperty("--egg", item.color);
      btn.style.setProperty("--egg-soft", item.soft);
      btn.setAttribute("aria-label", "Egg " + (i + 1) + ". Tap to open.");
      btn.dataset.index = String(i);
      btn.innerHTML =
        '<span class="egg-shell"><span class="egg-question" aria-hidden="true">?</span></span>' +
        '<span class="egg-crack" aria-hidden="true">💥</span>' +
        '<span class="egg-reveal" aria-hidden="true">' +
          '<span class="letter-block">' + item.letter + '</span>' +
          '<span class="icon">' + item.icon + '</span>' +
          '<span class="word">' + item.word + '</span>' +
          '<span class="gloss">' + item.gloss + '</span>' +
        '</span>';
      btn.addEventListener("click", function () { onEgg(btn, i); });
      grid.appendChild(btn);
      eggs.push(btn);
      dotsEl.appendChild(document.createElement("i"));
    });
    dots = Array.prototype.slice.call(dotsEl.querySelectorAll("i"));
    if (totalEl) totalEl.textContent = String(ITEMS.length);
    var letters = ITEMS.map(function (it) { return it.letter; });
    if (winLetters) winLetters.textContent = letters.join(" ");
    if (winNext) {
      var other = SETS[(setIndex + 1) % SETS.length];
      winNext.textContent = setIndex === 0 ? "Next eggs: " + other.label : "Back to " + other.label;
    }
    setBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-egg-set")) === setIndex ? "true" : "false");
    });
  }

  function useSet(i) {
    setIndex = i;
    ITEMS = SETS[i].items;
    reset();
    buildSet();
    if (history.replaceState) history.replaceState(null, "", i === 0 ? location.pathname : "#" + SETS[i].id);
  }

  /* ---------- interactions ---------- */
  function onEgg(btn, i) {
    if (busy) return;
    var item = ITEMS[i];

    // Already open: repeat the sound (very popular with toddlers).
    if (btn.classList.contains("is-open")) {
      chime();
      speak(item.letter + ". " + item.word + "!");
      showBubble(item, true);
      cheer(item.actor);
      return;
    }

    busy = true;
    var thisRound = roundId;
    btn.classList.add("is-wiggle");
    setTimeout(function () {
      if (thisRound !== roundId) return;
      btn.classList.remove("is-wiggle");
      btn.classList.add("is-cracking");
      setTimeout(function () {
        if (thisRound !== roundId) return;
        btn.classList.remove("is-cracking");
        btn.classList.add("is-open");
        btn.setAttribute("aria-label", item.letter + ", " + item.word + ". Tap to hear it again.");
        opened++;
        foundEl.textContent = String(opened);
        dots[i].classList.add("on");
        chime();
        speak(item.letter + ". " + item.word + "!");
        showBubble(item, false);
        cheer(item.actor);
        busy = false;
        if (opened === ITEMS.length) {
          setTimeout(function () { if (roundId === thisRound) win(); }, 900);
        }
      }, 430);
    }, 480);
  }

  function showBubble(item, repeat) {
    bubble.innerHTML =
      '<span class="word-big">' + item.letter + '</span> — ' + item.word +
      '<small>' + item.icon + " " + item.gloss + (repeat ? " · again" : "") + '</small>';
    bubble.classList.remove("show");
    // restart transition
    void bubble.offsetWidth;
    bubble.classList.add("show");
  }

  function cheer(name) {
    var el = actors[name];
    if (!el) return;
    el.classList.remove("cheer");
    void el.getBoundingClientRect();
    el.classList.add("cheer");
    setTimeout(function () { el.classList.remove("cheer"); }, 700);
  }

  /* ---------- win ---------- */
  var COLORS = ["#ff6b6b", "#4e7cf6", "#ffc93c", "#9b7bf0", "#35bfa0", "#f272a1"];

  function win() {
    winEl.classList.add("show");
    if (window.BloxStickers) window.BloxStickers.award("phonics-" + SETS[setIndex].id);
    speak(ITEMS.map(function (it) { return it.letter; }).join(", ") + ". Well done!");
    confetti();
    var first = winEl.querySelector("button");
    if (first) first.focus();
  }

  function confetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    confettiEl.innerHTML = "";
    for (var i = 0; i < 60; i++) {
      var piece = document.createElement("i");
      piece.style.left = Math.random() * 100 + "%";
      piece.style.background = COLORS[i % COLORS.length];
      piece.style.animationDuration = (1.6 + Math.random() * 1.8) + "s";
      piece.style.animationDelay = (Math.random() * 0.6) + "s";
      piece.style.transform = "rotate(" + Math.random() * 180 + "deg)";
      confettiEl.appendChild(piece);
    }
    setTimeout(function () { confettiEl.innerHTML = ""; }, 4200);
  }

  /* ---------- reset ---------- */
  function reset() {
    roundId++;
    busy = false;
    winEl.classList.remove("show");
    confettiEl.innerHTML = "";
    opened = 0;
    foundEl.textContent = "0";
    dots.forEach(function (d) { d.classList.remove("on"); });
    eggs.forEach(function (btn, i) {
      btn.classList.remove("is-open", "is-wiggle", "is-cracking");
      btn.setAttribute("aria-label", "Egg " + (i + 1) + ". Tap to open.");
    });
    bubble.classList.remove("show");
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  resetBtn.addEventListener("click", reset);
  winAgain.addEventListener("click", reset);
  if (winNext) winNext.addEventListener("click", function () { useSet((setIndex + 1) % SETS.length); });
  setBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var i = Number(b.getAttribute("data-egg-set"));
      if (i !== setIndex) useSet(i);
    });
  });
  window.addEventListener("hashchange", function () {
    var i = setFromHash();
    if (i !== setIndex) useSet(i);
  });

  buildSet();

  /* ---------- sound toggle ---------- */
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off";
    if (!soundOn && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  });

  // Escape closes the win card
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && winEl.classList.contains("show")) reset();
  });
})();
