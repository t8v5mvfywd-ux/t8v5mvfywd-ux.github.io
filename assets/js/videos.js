/* =========================================================
   BloxABC · video cards + click-to-play player
   - Data: window.BLOX_VIDEOS (assets/js/videos-data.js)
   - Nothing is loaded from YouTube until a visitor presses play.
     Then the player comes from youtube-nocookie.com (privacy-enhanced mode).
   - Only videos whose "published" time has passed are shown.
   ========================================================= */
(function () {
  "use strict";

  var SERIES = {
    "Opposite Words": { tone: "peach", game: "games/opposite-match.html", sheet: "worksheets/opposite-words.html" },
    "Phonics Egg": { tone: "sky", game: "games/phonics-egg.html", sheet: "worksheets/phonics-abc.html" },
    "3-Second Riddle": { tone: "lemon", sheet: "worksheets/riddles.html" },
    "Mystery Box": { tone: "lilac", game: "games/mystery-box.html", sheet: "worksheets/mystery-box.html" },
    "Count with Coco": { tone: "mint", game: "games/count-with-coco.html", sheet: "worksheets/count-with-coco.html" },
    "Colors": { tone: "pink" },
    "3-Second Quiz": { tone: "lemon" },
    "Coco's Silly Weekend": { tone: "mint" },
    "Can You Beat Bibo?": { tone: "peach" }
  };

  var YT_ID = /^[A-Za-z0-9_-]{11}$/;
  var DAY = 24 * 60 * 60 * 1000;

  function slug(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function episodeNumber(v) {
    var m = /#(\d+)/.exec(v.badge || "");
    return m ? parseInt(m[1], 10) : 0;
  }

  function gameHref(v) {
    var s = SERIES[v.series];
    if (!s || !s.game) return null;
    var n = episodeNumber(v);
    if (v.series === "Phonics Egg" && n >= 3) return s.game + "#g-l";
    if (v.series === "Mystery Box" && n > 0) return s.game + "#box" + n;
    return s.game;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Seoul" });
    } catch (e) {
      return iso.slice(0, 10);
    }
  }

  function visibleVideos() {
    var now = Date.now();
    var list = Array.isArray(window.BLOX_VIDEOS) ? window.BLOX_VIDEOS : [];
    return list
      .filter(function (v) {
        var t = Date.parse(v.published);
        return v && YT_ID.test(v.youtube || "") && !isNaN(t) && t <= now;
      })
      .sort(function (a, b) { return Date.parse(b.published) - Date.parse(a.published); });
  }

  /* ---------- player dialog ---------- */
  var dialog = null;
  var lastTrigger = null;

  function buildDialog() {
    dialog = el("dialog", "vid-dialog");
    dialog.setAttribute("aria-labelledby", "vid-dialog-title");
    var head = el("div", "vid-dialog-head");
    var title = el("h2", "vid-dialog-title");
    title.id = "vid-dialog-title";
    var close = el("button", "vid-close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", "Close video");
    close.addEventListener("click", function () { dialog.close(); });
    head.appendChild(title);
    head.appendChild(close);
    var frame = el("div", "vid-frame");
    var actions = el("div", "vid-dialog-actions");
    var note = el("p", "vid-note", "Playing from YouTube in privacy-enhanced mode · 유튜브 플레이어로 재생 중");
    dialog.appendChild(head);
    dialog.appendChild(frame);
    dialog.appendChild(actions);
    dialog.appendChild(note);
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      frame.textContent = "";
      if (lastTrigger) lastTrigger.focus();
    });
    document.body.appendChild(dialog);
  }

  function actionLinks(v, base, container) {
    var g = gameHref(v);
    var s = SERIES[v.series] && SERIES[v.series].sheet;
    if (g) {
      var a = el("a", "btn btn-mint btn-sm vid-btn", "🎮 Play the game");
      a.href = base + g;
      container.appendChild(a);
    }
    if (s) {
      var b = el("a", "btn btn-ghost btn-sm vid-btn", "🖨 Print the sheet");
      b.href = base + s;
      container.appendChild(b);
    }
  }

  function openPlayer(v, base, trigger) {
    var url = "https://www.youtube.com/shorts/" + v.youtube;
    if (typeof HTMLDialogElement === "undefined") {
      window.open(url, "_blank", "noopener");
      return;
    }
    if (!dialog) buildDialog();
    lastTrigger = trigger;
    dialog.querySelector(".vid-dialog-title").textContent = v.title + (v.emoji ? " " + v.emoji : "");
    var frame = dialog.querySelector(".vid-frame");
    frame.textContent = "";
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + v.youtube + "?autoplay=1&playsinline=1&rel=0";
    iframe.title = v.title + " — BloxABC video";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    frame.appendChild(iframe);
    var actions = dialog.querySelector(".vid-dialog-actions");
    actions.textContent = "";
    actionLinks(v, base, actions);
    var yt = el("a", "btn btn-ghost btn-sm vid-btn", "YouTube ↗");
    yt.href = url;
    yt.target = "_blank";
    yt.rel = "noopener";
    actions.appendChild(yt);
    dialog.showModal();
  }

  /* ---------- cards ---------- */
  function card(v, base, newest) {
    var s = SERIES[v.series] || {};
    var art = el("article", "vid-card tone-" + (s.tone || "sky"));
    art.setAttribute("data-series", slug(v.series));

    var poster = el("button", "vid-poster");
    poster.type = "button";
    poster.setAttribute("aria-label", "Play video: " + v.title + (v.badge ? " (" + v.badge + ")" : ""));
    if (v.badge) poster.appendChild(el("span", "vid-badge", v.badge));
    if (v.emoji) poster.appendChild(el("span", "vid-emoji", v.emoji));
    poster.appendChild(el("span", "vid-head", v.poster || v.title));
    var play = el("span", "vid-play");
    play.setAttribute("aria-hidden", "true");
    poster.appendChild(play);
    poster.addEventListener("click", function () { openPlayer(v, base, poster); });
    art.appendChild(poster);

    var body = el("div", "vid-body");
    body.appendChild(el("h3", "vid-title", v.title));
    var meta = el("p", "vid-meta");
    if (newest && Date.now() - Date.parse(v.published) < 2 * DAY) meta.appendChild(el("span", "vid-new", "NEW"));
    meta.appendChild(document.createTextNode(v.series + " · " + fmtDate(v.published)));
    body.appendChild(meta);
    var acts = el("div", "vid-actions");
    actionLinks(v, base, acts);
    if (acts.childNodes.length) body.appendChild(acts);
    art.appendChild(body);
    return art;
  }

  function filters(list, grid, videos) {
    var names = [];
    videos.forEach(function (v) { if (names.indexOf(v.series) < 0) names.push(v.series); });
    if (names.length < 2) return;
    var bar = el("div", "vid-filters");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Filter videos by series");
    var buttons = [];

    function apply(key) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.key === key ? "true" : "false"); });
      grid.querySelectorAll(".vid-card").forEach(function (c) {
        c.hidden = key !== "all" && c.getAttribute("data-series") !== key;
      });
    }

    ["all"].concat(names).forEach(function (name) {
      var key = name === "all" ? "all" : slug(name);
      var b = el("button", "vid-chip", name === "all" ? "All videos" : name);
      b.type = "button";
      b.dataset.key = key;
      b.addEventListener("click", function () {
        apply(key);
        if (history.replaceState) history.replaceState(null, "", key === "all" ? location.pathname : "#" + key);
      });
      buttons.push(b);
      bar.appendChild(b);
    });
    list.insertBefore(bar, grid);
    var start = (location.hash || "").replace("#", "");
    apply(buttons.some(function (b) { return b.dataset.key === start; }) ? start : "all");
  }

  function render(list) {
    var base = list.getAttribute("data-base") || "";
    var limit = parseInt(list.getAttribute("data-limit") || "0", 10);
    var videos = visibleVideos();
    var shown = limit > 0 ? videos.slice(0, limit) : videos;
    list.textContent = "";
    if (!shown.length) {
      list.appendChild(el("p", "vid-empty", "New videos are on the way — see the channel links below. 새 영상이 곧 올라와요."));
      return;
    }
    var grid = el("div", "vid-grid");
    shown.forEach(function (v, i) { grid.appendChild(card(v, base, i < 3)); });
    list.appendChild(grid);
    if (list.hasAttribute("data-filters")) filters(list, grid, shown);
  }

  document.querySelectorAll("[data-video-list]").forEach(render);
})();
