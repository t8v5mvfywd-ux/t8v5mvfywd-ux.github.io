/* =========================================================
   BloxABC · Opposite Words Match — game logic
   Vanilla JS, no dependencies, no tracking.
   Sound: Web Speech API (speechSynthesis) + tiny WebAudio chime.
   ========================================================= */
(function () {
  "use strict";

  var PAIRS = [
    {
      id: "big",
      left:  { word: "BIG",   gloss: "큰",   icon: "🐘", color: "#4e7cf6", soft: "#e8efff" },
      right: { word: "SMALL", gloss: "작은", icon: "🐭", color: "#f272a1", soft: "#ffe8f0" },
      line: "BIG and SMALL!", actor: "Bibo"
    },
    {
      id: "hot",
      left:  { word: "HOT",   gloss: "뜨거운", icon: "🔥", color: "#ff6b6b", soft: "#ffe9e6" },
      right: { word: "COLD",  gloss: "차가운", icon: "❄️", color: "#4e7cf6", soft: "#e6f2ff" },
      line: "HOT and COLD!", actor: "Bobi"
    },
    {
      id: "up",
      left:  { word: "UP",    gloss: "위로",  icon: "⬆️", color: "#35bfa0", soft: "#e2f8f0" },
      right: { word: "DOWN",  gloss: "아래로", icon: "⬇️", color: "#9b7bf0", soft: "#f0eaff" },
      line: "UP and DOWN!", actor: "Coco"
    },
    {
      id: "fast",
      left:  { word: "FAST",  gloss: "빠른",  icon: "🐇", color: "#f0b000", soft: "#fff5d9" },
      right: { word: "SLOW",  gloss: "느린",  icon: "🐢", color: "#35bfa0", soft: "#e2f8f0" },
      line: "FAST and SLOW!", actor: "Bibo"
    },
    {
      id: "happy",
      left:  { word: "HAPPY", gloss: "기쁜",  icon: "😄", color: "#f272a1", soft: "#ffe8f0" },
      right: { word: "SAD",   gloss: "슬픈",  icon: "😢", color: "#4e7cf6", soft: "#e8efff" },
      line: "HAPPY and SAD!", actor: "Bobi"
    }
  ];

  var leftCol = document.getElementById("omLeft");
  var rightCol = document.getElementById("omRight");
  var foundEl = document.getElementById("found");
  var dotsEl = document.getElementById("dots");
  var bubble = document.getElementById("bubble");
  var winEl = document.getElementById("win");
  var winPairs = document.getElementById("winPairs");
  var confettiEl = document.getElementById("confetti");
  var soundBtn = document.getElementById("soundBtn");
  var resetBtn = document.getElementById("resetBtn");
  var winAgain = document.getElementById("winAgain");

  if (!leftCol || !rightCol) return;

  var soundOn = true;
  var busy = false;
  var roundId = 0;          // bumped on reset so pending timers are abandoned
  var matchedCount = 0;
  var selected = null;      // { card: button, side: "left"|"right", pair: PAIRS[i] }
  var leftCards = [];       // [{ btn, pair }]
  var rightCards = [];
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

  // Soft two-note sparkle (works even when speech is unavailable).
  function chime(descend) {
    if (!soundOn) return;
    var ac = ctx();
    if (!ac) return;
    var now = ac.currentTime;
    var notes = descend ? [520, 390] : [660, 990];
    notes.forEach(function (freq, i) {
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = descend ? "sine" : "triangle";
      osc.frequency.value = freq;
      var t = now + i * (descend ? 0.14 : 0.11);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(descend ? 0.1 : 0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (descend ? 0.26 : 0.22));
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + (descend ? 0.3 : 0.24));
    });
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

  function speak(text) {
    if (!soundOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.8;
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

  /* ---------- cards ---------- */
  function makeCard(item, side, pair) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "om-card om-card--" + side;
    btn.style.setProperty("--card", item.color);
    btn.style.setProperty("--card-soft", item.soft);
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", item.word + ", " + item.gloss + ". " +
      (side === "left" ? "Word card." : "Opposite card.") + " Tap to choose.");
    btn.dataset.side = side;
    btn.dataset.pair = pair.id;
    btn.innerHTML =
      '<span class="om-icon" aria-hidden="true">' + item.icon + '</span>' +
      '<span class="om-words">' +
        '<span class="om-word">' + item.word + '</span>' +
        '<span class="om-gloss">' + item.gloss + '</span>' +
      '</span>' +
      '<span class="om-spark" aria-hidden="true">✨</span>';
    btn.addEventListener("click", function () { onCard(btn, item, side, pair); });
    return btn;
  }

  // Fisher–Yates, so the right column is never in the same order twice.
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildBoard() {
    leftCol.innerHTML = "";
    rightCol.innerHTML = "";
    leftCards = [];
    rightCards = [];

    PAIRS.forEach(function (pair) {
      var btn = makeCard(pair.left, "left", pair);
      leftCol.appendChild(btn);
      leftCards.push({ btn: btn, pair: pair, item: pair.left });
    });

    shuffle(PAIRS).forEach(function (pair) {
      var btn = makeCard(pair.right, "right", pair);
      rightCol.appendChild(btn);
      rightCards.push({ btn: btn, pair: pair, item: pair.right });
    });
  }

  // progress dots
  PAIRS.forEach(function () {
    var dot = document.createElement("i");
    dotsEl.appendChild(dot);
  });
  var dots = dotsEl.querySelectorAll("i");

  /* ---------- interactions ---------- */
  function onCard(btn, item, side, pair) {
    // A matched pair stays live: tapping it repeats the sentence.
    if (btn.classList.contains("is-matched")) {
      chime(false);
      speak(pair.line);
      showBubble(pair, "again");
      cheer(pair.actor);
      return;
    }
    if (busy) return;

    // Same card tapped again: put it back.
    if (selected && selected.card === btn) {
      setSelected(null);
      return;
    }

    // First pick, or switching within the same column.
    if (!selected || selected.side === side) {
      setSelected({ card: btn, side: side, pair: pair });
      chime(false);
      speak(item.word + ".");
      showBubbleOne(item, side);
      return;
    }

    // Second pick: try the pair.
    var first = selected;
    setSelected(null);
    if (first.pair === pair) {
      matched(first.card, btn, pair);
    } else {
      miss(first.card, btn);
    }
  }

  function setSelected(next) {
    if (selected && selected.card) {
      selected.card.classList.remove("is-selected");
      selected.card.setAttribute("aria-pressed", "false");
    }
    selected = next;
    if (next) {
      next.card.classList.add("is-selected");
      next.card.setAttribute("aria-pressed", "true");
    }
  }

  function matched(a, b, pair) {
    busy = true;
    var thisRound = roundId;
    a.classList.add("is-matched");
    b.classList.add("is-matched");
    a.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-pressed", "false");
    a.setAttribute("aria-label", pair.line + " Matched. Tap to hear it again.");
    b.setAttribute("aria-label", pair.line + " Matched. Tap to hear it again.");

    matchedCount++;
    foundEl.textContent = String(matchedCount);
    dots[matchedCount - 1].classList.add("on");

    chime(false);
    setTimeout(function () {
      if (thisRound !== roundId) return;
      speak(pair.line);
    }, 180);
    showBubble(pair, "match");
    cheer(pair.actor);

    setTimeout(function () {
      if (thisRound !== roundId) return;
      busy = false;
      if (matchedCount === PAIRS.length) win();
    }, 700);
  }

  function miss(a, b) {
    busy = true;
    var thisRound = roundId;
    a.classList.add("is-wrong");
    b.classList.add("is-wrong");
    chime(true);
    showTryAgain();
    setTimeout(function () {
      if (thisRound !== roundId) return;
      a.classList.remove("is-wrong");
      b.classList.remove("is-wrong");
      busy = false;
    }, 620);
  }

  function showBubbleOne(item, side) {
    bubble.innerHTML =
      '<span class="word-big">' + item.word + '</span>' +
      '<small>' + item.icon + " " + item.gloss +
      (side === "left" ? " · now find its opposite" : " · now find its word") + '</small>';
    pop();
  }

  function showBubble(pair, mode) {
    var again = mode === "again";
    bubble.innerHTML =
      '<span class="word-big">' + pair.left.icon + ' ' + pair.left.word + '</span>' +
      ' ↔ ' +
      '<span class="word-big">' + pair.right.word + ' ' + pair.right.icon + '</span>' +
      '<small>' + pair.line + (again ? " · again" : "") + '</small>';
    pop();
  }

  function showTryAgain() {
    bubble.innerHTML =
      '<span class="word-big">Try again</span>' +
      '<small>🙂 다시 한 번 찾아볼까요?</small>';
    pop();
  }

  function pop() {
    bubble.classList.remove("show");
    void bubble.offsetWidth; // restart the transition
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
    winPairs.innerHTML = PAIRS.map(function (p) {
      return '<b>' + p.left.word + '</b> · <b>' + p.right.word + '</b>';
    }).join(" &nbsp;·&nbsp; ");
    winEl.classList.add("show");
    if (window.BloxStickers) window.BloxStickers.award("opposite-match");
    speak("Big and small, hot and cold, up and down, fast and slow, happy and sad. Well done!");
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
    setSelected(null);
    winEl.classList.remove("show");
    confettiEl.innerHTML = "";
    matchedCount = 0;
    foundEl.textContent = "0";
    dots.forEach(function (d) { d.classList.remove("on"); });
    bubble.classList.remove("show");
    buildBoard();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  resetBtn.addEventListener("click", reset);
  winAgain.addEventListener("click", reset);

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

  buildBoard();
})();
