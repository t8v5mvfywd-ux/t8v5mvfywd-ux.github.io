/* =========================================================
   BloxABC · Count with Coco — game logic
   Tap each thing to count it out loud, then tap the number block.
   Rounds follow the "Count with Coco" videos: #1 apple / balls /
   ducks, #2 stars / cars, #3 cookies / bells, #4–#6 snowflakes /
   stockings / presents (8, 9, 10). Open with #round-8 to start at
   that round. No microphone, no tracking.
   ========================================================= */
(function () {
  "use strict";
  var K = window.BloxKit;
  if (!K) return;

  var WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  var ROUNDS = [
    { n: 1, icon: "🍎", one: "apple", many: "apple",  gloss: "사과",   actor: "Bibo" },
    { n: 2, icon: "⚽", one: "ball",  many: "balls",  gloss: "공",     actor: "Bobi" },
    { n: 3, icon: "🦆", one: "duck",  many: "ducks",  gloss: "오리",   actor: "Coco" },
    { n: 4, icon: "⭐", one: "star",  many: "stars",  gloss: "별",     actor: "Bibo" },
    { n: 5, icon: "🚗", one: "car",   many: "cars",   gloss: "자동차", actor: "Bobi" },
    { n: 6, icon: "🍪", one: "cookie", many: "cookies", gloss: "쿠키", actor: "Bibo" },
    { n: 7, icon: "🔔", one: "bell",  many: "bells",  gloss: "종",     actor: "Bobi" },
    { n: 8, icon: "❄️", one: "snowflake", many: "snowflakes", gloss: "눈송이", actor: "Coco" },
    { n: 9, icon: "🧦", one: "stocking", many: "stockings", gloss: "양말", actor: "Bibo" },
    { n: 10, icon: "🎁", one: "present", many: "presents", gloss: "선물", actor: "Bobi" }
  ];
  var MAX = ROUNDS.length;
  var BLOCK_COLORS = ["#ff6b6b", "#4e7cf6", "#ffc93c", "#35bfa0", "#9b7bf0",
                      "#ff8f3c", "#3cb4e6", "#f06bb5", "#7bc950", "#5a6cf0"];

  var $ = function (id) { return document.getElementById(id); };
  var tray = $("ccTray"), tally = $("ccTally"), blocksEl = $("ccBlocks"), nextBtn = $("ccNext");
  var bubble = $("bubble"), foundEl = $("found"), dotsEl = $("dots");
  var winEl = $("win"), confettiEl = $("confetti");
  if (!tray || !blocksEl) return;

  K.bindSoundButton($("soundBtn"));

  var idx = 0, counted = 0, done = 0, busy = false, roundId = 0, phase = "count";

  ROUNDS.forEach(function () { dotsEl.appendChild(document.createElement("i")); });
  var dots = dotsEl.querySelectorAll("i");

  // number blocks 1–10 (built once)
  var blocks = [];
  for (var i = 1; i <= MAX; i++) {
    (function (num) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cc-block";
      btn.style.setProperty("--block", BLOCK_COLORS[num - 1]);
      btn.textContent = String(num);
      btn.setAttribute("aria-label", "Number " + num);
      btn.addEventListener("click", function () { pickNumber(btn, num); });
      blocksEl.appendChild(btn);
      blocks.push(btn);
    })(i);
  }

  function label(r, k) { return k === 1 ? r.one : r.many; }

  function setRound() {
    roundId++;
    busy = false;
    phase = "count";
    counted = 0;
    var r = ROUNDS[idx];
    tray.innerHTML = "";
    tray.classList.toggle("is-many", r.n > 5);
    tray.parentNode.classList.toggle("is-many", r.n > 5);
    tally.textContent = "0";
    nextBtn.hidden = true;
    blocksEl.classList.add("is-waiting");
    blocks.forEach(function (b) { b.classList.remove("is-right", "is-wrong"); b.disabled = true; });
    for (var k = 0; k < r.n; k++) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "cc-item";
      item.setAttribute("aria-label", r.one + ". Tap to count it.");
      item.innerHTML = '<span aria-hidden="true">' + r.icon + '</span><b class="cc-item-num" aria-hidden="true"></b>';
      item.addEventListener("click", countItem);
      tray.appendChild(item);
    }
    K.bubble(bubble, "Count with Coco!", "하나씩 눌러서 세어 보세요 · tap each " + r.one);
  }

  function countItem(e) {
    var item = e.currentTarget;
    if (phase !== "count" || item.classList.contains("is-counted")) return;
    var r = ROUNDS[idx];
    counted++;
    item.classList.add("is-counted");
    item.querySelector(".cc-item-num").textContent = String(counted);
    item.setAttribute("aria-label", r.one + ", number " + counted + ".");
    tally.textContent = String(counted);
    K.replay(tally, "is-bump", 400);
    K.chime("pop");
    K.say(WORDS[counted] + "!");
    if (counted === r.n) {
      phase = "pick";
      var thisRound = roundId;
      setTimeout(function () {
        if (thisRound !== roundId) return;
        var line = WORDS[r.n] + " " + label(r, r.n) + "!";
        K.say([line, "Which number?"]);
        K.bubble(bubble, line, "몇 개였죠? 숫자 블록을 눌러 보세요");
        blocksEl.classList.remove("is-waiting");
        blocks.forEach(function (b) { b.disabled = false; });
      }, 650);
    }
  }

  function pickNumber(btn, num) {
    if (phase !== "pick" || busy) return;
    var r = ROUNDS[idx];
    if (num !== r.n) {
      K.chime("down");
      K.replay(btn, "is-wrong", 600);
      K.say("Let's count again!");
      K.bubble(bubble, "Try again", "🙂 다시 세어 볼까요?");
      return;
    }
    busy = true;
    phase = "done";
    var thisRound = roundId;
    btn.classList.add("is-right");
    K.chime("up");
    K.cheer(r.actor);
    var counting = WORDS.slice(1, r.n + 1).join(", ");
    K.say([r.n > 1 ? counting + "!" : "One!", "Yes! " + WORDS[r.n] + "!"]);
    K.bubble(bubble, r.n + " " + r.icon, WORDS[r.n] + " " + label(r, r.n) + " · " + r.gloss);
    if (!dots[idx].classList.contains("on")) {
      dots[idx].classList.add("on");
      done++;
      foundEl.textContent = String(done);
    }
    setTimeout(function () {
      if (thisRound !== roundId) return;
      busy = false;
      if (done === ROUNDS.length) { win(); return; }
      nextBtn.hidden = false;
      nextBtn.focus();
    }, 1300);
  }

  function next() {
    idx = (idx + 1) % ROUNDS.length;
    setRound();
  }

  function win() {
    winEl.classList.add("show");
    if (window.BloxStickers) window.BloxStickers.award("count-with-coco");
    K.chime("dingdong");
    K.say("One, two, three, four, five, six, seven, eight, nine, ten! You counted them all!");
    K.confetti(confettiEl);
    var first = winEl.querySelector("button");
    if (first) first.focus();
  }

  function reset() {
    idx = 0;
    done = 0;
    foundEl.textContent = "0";
    dots.forEach(function (d) { d.classList.remove("on"); });
    winEl.classList.remove("show");
    confettiEl.innerHTML = "";
    K.stopSpeech();
    setRound();
  }

  nextBtn.addEventListener("click", next);
  $("resetBtn").addEventListener("click", reset);
  $("winAgain").addEventListener("click", reset);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && winEl.classList.contains("show")) reset();
  });

  // #round-8 (or #8) opens that round, for links from a video's description
  var m = /^#(?:round-)?(\d+)$/.exec(window.location.hash || "");
  if (m) {
    var start = parseInt(m[1], 10);
    if (start >= 1 && start <= MAX) idx = start - 1;
  }

  setRound();
})();
