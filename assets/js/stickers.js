/* =========================================================
   BloxABC · Sticker board
   A finished game gives one sticker. The record stays in this
   browser only (localStorage), is never sent anywhere, and the
   board page has a button to clear it.
   ========================================================= */
(function () {
  "use strict";

  var KEY = "bloxabc.stickers.v1";
  var STICKERS = [
    { id: "phonics-a-f",     icon: "🥚", name: "Egg Hunt A–F",    kr: "파닉스 A–F",   href: "games/phonics-egg.html",       color: "#ffc93c" },
    { id: "phonics-g-l",     icon: "🎁", name: "Egg Hunt G–L",    kr: "파닉스 G–L",   href: "games/phonics-egg.html#g-l",   color: "#ff6b6b" },
    { id: "opposite-match",  icon: "🐘", name: "Opposite Match",  kr: "반대말 짝짓기", href: "games/opposite-match.html",    color: "#4e7cf6" },
    { id: "mystery-box",     icon: "🦆", name: "Mystery Box",     kr: "미스터리 박스", href: "games/mystery-box.html",       color: "#9b7bf0" },
    { id: "count-with-coco", icon: "🔢", name: "Count with Coco", kr: "숫자 세기",    href: "games/count-with-coco.html",   color: "#35bfa0" }
  ];

  // Path back to the site root, worked out from this script's own address.
  var root = "";
  var me = document.currentScript && document.currentScript.getAttribute("src");
  if (me) root = me.replace(/assets\/js\/stickers\.js.*$/, "");

  function read() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) { return {}; }
  }
  function save(v) {
    try { window.localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function find(id) {
    for (var i = 0; i < STICKERS.length; i++) if (STICKERS[i].id === id) return STICKERS[i];
    return null;
  }

  // Called by a game when it is finished. Adds a line to the win card.
  function award(id) {
    var s = find(id);
    if (!s) return false;
    var got = read();
    var isNew = !got[id];
    if (isNew) {
      var d = new Date();
      got[id] = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    }
    var saved = save(got);
    var card = document.querySelector("#win .win-card");
    if (card) {
      var old = card.querySelector(".sticker-note");
      if (old) old.parentNode.removeChild(old);
      var p = document.createElement("p");
      p.className = "sticker-note";
      var count = Object.keys(got).filter(find).length;
      p.innerHTML = '<span class="sticker-note-icon" aria-hidden="true" style="--st:' + s.color + '">' + s.icon + "</span>" +
        "<span>" + (isNew ? "New sticker! 스티커를 받았어요" : "You already have this sticker. 이미 받은 스티커예요") +
        (saved ? " · " + count + " / " + STICKERS.length : "") +
        ' <a href="' + root + 'stickers.html">⭐ Sticker board</a></span>';
      card.appendChild(p);
    }
    return isNew;
  }

  function clear() {
    try { window.localStorage.removeItem(KEY); } catch (e) {}
  }

  window.BloxStickers = { award: award, read: read, clear: clear, list: STICKERS };

  /* ---------- board page ---------- */
  var board = document.getElementById("stickerBoard");
  if (!board) return;
  var countEl = document.getElementById("stickerCount");
  var totalEl = document.getElementById("stickerTotal");
  var clearBtn = document.getElementById("stickerClear");
  var fullEl = document.getElementById("stickerFull");

  function render() {
    var got = read();
    board.innerHTML = "";
    var n = 0;
    STICKERS.forEach(function (s) {
      var has = !!got[s.id];
      if (has) n++;
      var li = document.createElement("li");
      li.className = "sticker" + (has ? " is-got" : "");
      li.style.setProperty("--st", s.color);
      li.innerHTML = has
        ? '<span class="sticker-face" aria-hidden="true">' + s.icon + "</span><b>" + s.name + "</b><small>" + s.kr + " · " + got[s.id] + "</small>"
        : '<span class="sticker-face" aria-hidden="true">?</span><b>' + s.name + "</b><small>" + s.kr + '</small><a class="btn btn-ghost btn-sm" href="' + root + s.href + '">Play</a>';
      li.setAttribute("aria-label", s.name + (has ? ": sticker collected" : ": not yet"));
      board.appendChild(li);
    });
    if (countEl) countEl.textContent = String(n);
    if (totalEl) totalEl.textContent = String(STICKERS.length);
    if (fullEl) fullEl.hidden = n !== STICKERS.length;
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (window.confirm("Clear all stickers on this device? 이 기기의 스티커를 모두 지울까요?")) { clear(); render(); }
    });
  }
  render();
})();
