/* =========================================================
   BloxABC · Mystery Box — game logic
   Same flow as the "Mystery Box" Shorts: hear a sound, see a
   shadow, guess, then the box opens. Box numbers match the videos
   (Box #1 = Mystery Box #1 video). No microphone, no tracking.
   ========================================================= */
(function () {
  "use strict";
  var K = window.BloxKit;
  if (!K) return;

  // Order = video order. Add a box here when a new Mystery Box video goes out.
  var BOXES = [
    { n: 1, word: "duck",  gloss: "오리",   icon: "🦆", sound: "Quack, quack!", first: "D", actor: "Bibo" },
    { n: 2, word: "cow",   gloss: "소",     icon: "🐄", sound: "Moo, moo!",     first: "C", actor: "Bobi" },
    { n: 3, word: "cat",   gloss: "고양이", icon: "🐱", sound: "Meow, meow!",   first: "C", actor: "Coco" },
    { n: 4, word: "sheep", gloss: "양",     icon: "🐑", sound: "Baa, baa!",     first: "SH", actor: "Bibo" },
    { n: 5, word: "pig",   gloss: "돼지",   icon: "🐷", sound: "Oink, oink!",   first: "P", actor: "Bobi" },
    { n: 6, word: "dog",   gloss: "강아지", icon: "🐶", sound: "Woof, woof!",   first: "D", actor: "Coco" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var boxBtn = $("mbBox"), boxNum = $("mbNum"), shadow = $("mbShadow"), prize = $("mbPrize");
  var listenBtn = $("mbListen"), nextBtn = $("mbNext"), choicesEl = $("mbChoices");
  var bubble = $("bubble"), foundEl = $("found"), dotsEl = $("dots");
  var winEl = $("win"), confettiEl = $("confetti");
  if (!boxBtn || !choicesEl) return;

  K.bindSoundButton($("soundBtn"));

  var idx = 0, solved = 0, busy = false, roundId = 0, stage = "closed";

  BOXES.forEach(function () { dotsEl.appendChild(document.createElement("i")); });
  var dots = dotsEl.querySelectorAll("i");

  // Start on a box from the link, e.g. mystery-box.html#box2 (used in video CTAs).
  var m = /box(\d+)/.exec(location.hash || "");
  if (m) {
    var want = parseInt(m[1], 10);
    BOXES.forEach(function (b, i) { if (b.n === want) idx = i; });
  }

  function current() { return BOXES[idx]; }

  function setRound() {
    roundId++;
    busy = false;
    stage = "closed";
    var b = current();
    boxBtn.className = "mb-box";
    boxBtn.setAttribute("aria-label", "Mystery box number " + b.n + ". Tap to shake it and listen.");
    boxNum.textContent = "#" + b.n;
    shadow.textContent = b.icon;
    prize.innerHTML = '<span class="mb-prize-icon">' + b.icon + '</span><span class="mb-prize-word">' + b.word.toUpperCase() + '</span><span class="mb-prize-gloss">' + b.gloss + '</span>';
    choicesEl.innerHTML = "";
    choicesEl.hidden = true;
    listenBtn.hidden = true;
    nextBtn.hidden = true;
    K.bubble(bubble, "What's in the box?", "Box #" + b.n + " · 상자를 눌러 흔들어 보세요");
  }

  function shake() {
    if (busy || stage === "open") return;
    var b = current();
    var thisRound = roundId;
    K.chime("pop");
    K.replay(boxBtn, "is-shaking", 900);
    K.say(["Listen!", b.sound]);
    K.bubble(bubble, "👂 Listen!", b.sound);
    if (stage === "closed") {
      stage = "shadow";
      setTimeout(function () {
        if (thisRound !== roundId) return;
        boxBtn.classList.add("has-shadow");
        listenBtn.hidden = false;
        buildChoices();
        K.bubble(bubble, "Look! A shadow!", "그림자를 보고 상자 속 친구를 골라 보세요");
      }, 1500);
    }
  }

  function buildChoices() {
    var b = current();
    var others = K.shuffle(BOXES.filter(function (x) { return x !== b; })).slice(0, 2);
    var opts = K.shuffle([b].concat(others));
    choicesEl.innerHTML = "";
    opts.forEach(function (o) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mb-choice";
      btn.setAttribute("aria-label", o.word + ", " + o.gloss);
      btn.innerHTML = '<span class="mb-choice-icon" aria-hidden="true">' + o.icon + '</span><span class="mb-choice-word">' + o.word + '</span>';
      btn.addEventListener("click", function () { pick(btn, o); });
      choicesEl.appendChild(btn);
    });
    choicesEl.hidden = false;
  }

  function pick(btn, o) {
    if (busy || stage === "open") return;
    var b = current();
    if (o !== b) {
      K.chime("down");
      K.replay(btn, "is-wrong", 600);
      K.say("Hmm, not this one!");
      K.bubble(bubble, "Try again", "🙂 소리를 다시 들어 볼까요?");
      return;
    }
    busy = true;
    stage = "open";
    var thisRound = roundId;
    btn.classList.add("is-right");
    boxBtn.classList.add("is-open");
    boxBtn.setAttribute("aria-label", "Box number " + b.n + " is open: " + b.word + ".");
    K.chime("up");
    K.cheer(b.actor);
    var w = b.word.charAt(0).toUpperCase() + b.word.slice(1);
    var stutter = b.first.charAt(0) + "-" + b.first.charAt(0) + "-" + w + "!";
    K.say([stutter, "It's a " + b.word + "!", b.sound]);
    K.bubble(bubble, b.icon + " " + b.word.toUpperCase() + "!", b.gloss + " · It's a " + b.word + "!");
    if (!dots[idx].classList.contains("on")) {
      dots[idx].classList.add("on");
      solved++;
      foundEl.textContent = String(solved);
    }
    setTimeout(function () {
      if (thisRound !== roundId) return;
      busy = false;
      if (solved === BOXES.length) { win(); return; }
      nextBtn.hidden = false;
      nextBtn.focus();
    }, 1400);
  }

  function next() {
    for (var step = 1; step <= BOXES.length; step++) {
      var j = (idx + step) % BOXES.length;
      if (!dots[j].classList.contains("on")) { idx = j; break; }
    }
    setRound();
  }

  function win() {
    winEl.classList.add("show");
    if (window.BloxStickers) window.BloxStickers.award("mystery-box");
    K.chime("dingdong");
    K.say("You opened every box! Well done!");
    K.confetti(confettiEl);
    var first = winEl.querySelector("button");
    if (first) first.focus();
  }

  function reset() {
    solved = 0;
    idx = 0;
    foundEl.textContent = "0";
    dots.forEach(function (d) { d.classList.remove("on"); });
    winEl.classList.remove("show");
    confettiEl.innerHTML = "";
    K.stopSpeech();
    setRound();
  }

  boxBtn.addEventListener("click", shake);
  listenBtn.addEventListener("click", shake);
  nextBtn.addEventListener("click", next);
  $("resetBtn").addEventListener("click", reset);
  $("winAgain").addEventListener("click", reset);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && winEl.classList.contains("show")) reset();
  });

  setRound();
})();
