/* =========================================================
   BloxABC · Weekly plan (worksheets/weekly-plan.html)
   Fills the printable table with the latest 7 public videos
   from window.BLOX_VIDEOS (assets/js/videos-data.js), oldest first.
   ========================================================= */
(function () {
  "use strict";

  var tbody = document.getElementById("wpRows");
  if (!tbody) return;
  var rangeEl = document.getElementById("wpRange");

  var GAMES = {
    "Opposite Words":  ["Opposite Match", "반대말 짝짓기"],
    "Phonics Egg":     ["Phonics Egg Hunt", "파닉스 알 찾기"],
    "Mystery Box":     ["Mystery Box", "미스터리 박스"],
    "Count with Coco": ["Count with Coco", "코코랑 숫자 세기"],
    "3-Second Riddle": ["Mystery Box", "미스터리 박스 (비슷한 놀이)"]
  };
  var SHEETS = {
    "Opposite Words":  ["Opposite Words sheet", "반대말 학습지"],
    "3-Second Riddle": ["3-Second Riddles sheet", "수수께끼 학습지"],
    "Mystery Box":     ["Mystery Box sheet", "미스터리 박스 학습지"],
    "Count with Coco": ["Count with Coco sheet", "숫자 세기 학습지"]
  };
  var YT_ID = /^[A-Za-z0-9_-]{11}$/;

  function num(v) {
    var m = /#(\d+)/.exec(v.badge || "");
    return m ? parseInt(m[1], 10) : 0;
  }
  function game(v) {
    var g = GAMES[v.series];
    if (!g) return null;
    if (v.series === "Phonics Egg") return [g[0] + (num(v) >= 3 ? " G–L" : " A–F"), g[1] + (num(v) >= 3 ? " G–L" : " A–F")];
    return g;
  }
  function sheet(v) {
    // The phonics worksheet covers A·B·C only, so it goes with Phonics #1.
    if (v.series === "Phonics Egg") return num(v) === 1 ? ["Phonics A · B · C sheet", "파닉스 A·B·C 학습지"] : null;
    return SHEETS[v.series] || null;
  }
  function cell(tr, main, sub, cls) {
    var td = document.createElement("td");
    if (cls) td.className = cls;
    var b = document.createElement(main.bold ? "b" : "span");
    b.textContent = main.text;
    td.appendChild(b);
    if (sub) { td.appendChild(document.createElement("br")); var s = document.createElement("small"); s.textContent = sub; td.appendChild(s); }
    tr.appendChild(td);
    return td;
  }
  function checks(tr, labels) {
    var td = document.createElement("td");
    td.className = "wp-check";
    labels.forEach(function (l) { var s = document.createElement("span"); s.textContent = "☐ " + l; td.appendChild(s); });
    tr.appendChild(td);
  }

  var now = Date.now();
  var list = (Array.isArray(window.BLOX_VIDEOS) ? window.BLOX_VIDEOS : [])
    .filter(function (v) { var t = Date.parse(v.published); return v && YT_ID.test(v.youtube || "") && !isNaN(t) && t <= now; })
    .sort(function (a, b) { return Date.parse(a.published) - Date.parse(b.published); })
    .slice(-7);

  tbody.innerHTML = "";
  list.forEach(function (v, i) {
    var tr = document.createElement("tr");
    cell(tr, { text: "Day " + (i + 1) }, null, "wp-day");
    cell(tr, { text: (v.emoji ? v.emoji + " " : "") + v.title, bold: true }, v.badge || v.series);
    var g = game(v), s = sheet(v);
    cell(tr, { text: g ? g[0] : "—" }, g ? g[1] : "");
    cell(tr, { text: s ? s[0] : "—" }, s ? s[1] : "");
    checks(tr, ["봤어요", "했어요", "스티커"]);
    tbody.appendChild(tr);
  });
  for (var d = list.length + 1; d <= 7; d++) {
    var tr = document.createElement("tr");
    cell(tr, { text: "Day " + d }, null, "wp-day");
    var td = document.createElement("td");
    td.colSpan = 3;
    td.innerHTML = "<b>⭐ Favourite day</b> — play your favourite game again and say all the words. <small>제일 좋아하는 게임을 다시 하고 단어를 모두 말해 보세요.</small>";
    tr.appendChild(td);
    checks(tr, ["했어요"]);
    tbody.appendChild(tr);
  }
  if (rangeEl && list.length) {
    var f = list[0], l = list[list.length - 1];
    rangeEl.textContent = "Latest " + list.length + " videos: " + f.title + " → " + l.title;
  }
})();
