/* مكتبة الملفات والصور والإشعارات — بتقرا من data/pdfs.json و data/images.json و data/notifications.json */
(function () {
  "use strict";
  var H = window.HWA;
  var page = document.body.dataset.page;
  var chipsEl = document.getElementById("lib-chips");

  var NAMES = { arabic: "عربي", english: "إنجليزي", physics: "فيزياء", math: "رياضيات", science: "علوم" };

  function chips(items, onPick) {
    if (!chipsEl) return;
    chipsEl.textContent = "";
    [{ key: "all", name: "الكل" }].concat(items).forEach(function (o, i) {
      var b = H.el("button", "chip" + (i === 0 ? " is-on" : ""), o.name);
      b.type = "button";
      b.addEventListener("click", function () {
        chipsEl.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-on", c === b); });
        onPick(o.key);
      });
      chipsEl.appendChild(b);
    });
  }

  function emptyState(box, title, text) {
    box.textContent = "";
    var e = H.el("div", "empty");
    e.innerHTML = H.icon("info") + "<strong>" + title + "</strong><span>" + text + "</span>";
    box.appendChild(e);
  }

  function subjectsIn(items) {
    var seen = [];
    items.forEach(function (it) {
      var k = it.subject || "other";
      if (seen.indexOf(k) === -1) seen.push(k);
    });
    return seen.map(function (k) { return { key: k, name: NAMES[k] || k }; });
  }

  // ---------- ملفات PDF ----------
  if (page === "files") {
    var list = document.getElementById("lib-list");
    fetch("data/pdfs.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (items) {
      items = items || [];
      if (!items.length) {
        emptyState(list, "مفيش ملفات PDF لسه",
          "أول ما تتنزّل مذكرات ومراجعات، هتلاقيها هنا جاهزة للتحميل. تابع القناة علشان تعرف أول واحد.");
        if (chipsEl) chipsEl.hidden = true;
        return;
      }
      var filter = "all";
      function draw() {
        list.textContent = "";
        items.filter(function (it) { return filter === "all" || it.subject === filter; }).forEach(function (it) {
          var card = H.el("article", "pdf-card");
          card.appendChild(H.el("span", "pdf-ico", "PDF"));
          var grow = H.el("div");
          grow.style.flex = "1 1 auto";
          grow.style.minWidth = "0";
          grow.appendChild(H.el("p", "rtitle", it.title || "ملف"));
          grow.appendChild(H.el("p", "rsub", (NAMES[it.subject] || it.subject || "") + (it.size ? " · " + it.size : "")));
          card.appendChild(grow);
          var a = H.el("a", "icon-btn");
          a.href = it.url || "#";
          a.target = "_blank";
          a.rel = "noopener";
          a.setAttribute("aria-label", "تحميل " + (it.title || "الملف"));
          a.innerHTML = H.icon("download");
          a.style.color = "var(--primary-strong)";
          card.appendChild(a);
          list.appendChild(card);
        });
      }
      chips(subjectsIn(items), function (k) { filter = k; draw(); });
      draw();
    }).catch(function () { emptyState(list, "تعذّر التحميل", "اتأكد من النت وجرّب تحديث الصفحة."); });
    return;
  }

  // ---------- الصور ----------
  if (page === "images") {
    var grid = document.getElementById("lib-grid");
    fetch("data/images.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (items) {
      items = items || [];
      if (!items.length) {
        emptyState(grid, "مفيش صور لسه",
          "صور الملازم والسبورات هتتجمع هنا. تابع القناة علشان تعرف أول واحد.");
        grid.style.display = "block";
        if (chipsEl) chipsEl.hidden = true;
        return;
      }
      var filter = "all";
      function draw() {
        grid.textContent = "";
        items.filter(function (it) { return filter === "all" || it.subject === filter; }).forEach(function (it) {
          var fig = document.createElement("figure");
          var a = document.createElement("a");
          a.href = it.link || it.src || "#";
          a.target = "_blank";
          a.rel = "noopener";
          var img = document.createElement("img");
          img.src = it.src;
          img.alt = it.title || "";
          img.loading = "lazy";
          a.appendChild(img);
          fig.appendChild(a);
          var cap = document.createElement("figcaption");
          cap.textContent = it.title || "";
          fig.appendChild(cap);
          grid.appendChild(fig);
        });
      }
      chips(subjectsIn(items), function (k) { filter = k; draw(); });
      draw();
    }).catch(function () { emptyState(grid, "تعذّر التحميل", "اتجرّب تحديث الصفحة."); });
    return;
  }

  // ---------- الإشعارات ----------
  var notif = document.getElementById("notif-list");
  if (notif) {
    fetch("data/notifications.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (items) {
      items = items || [];
      if (!items.length) {
        emptyState(notif, "مفيش إشعارات لسه",
          "لما ينزل فيديو أو ملف جديد، الإشعار هيظهر هنا كمان غير البوش.");
        return;
      }
      items.forEach(function (it) {
        var row = H.el(it.href ? "a" : "div", "row");
        if (it.href) row.href = it.href;
        var ico = it.type === "pdf" ? "files" : it.type === "image" ? "images" : "video";
        row.innerHTML = '<span class="ri">' + H.icon(ico) + "</span>" +
          '<span class="rgrow"><span class="rtitle">' + (it.title || "") + "</span>" +
          '<span class="rsub">' + (it.body || "") + (it.time ? " · " + it.time : "") + "</span></span>" +
          (it.href ? '<span class="rchev">' + H.icon("chevron") + "</span>" : "");
        notif.appendChild(row);
      });
    }).catch(function () { emptyState(notif, "تعذّر التحميل", "جرّب تحديث الصفحة."); });
  }

  // ---------- شريط الإشعارات ----------
  var card = document.getElementById("notify-card");
  var allow = document.getElementById("notify-allow");
  if (card && allow) {
    H.follow.withOneSignal(function (OneSignal) {
      function refresh() {
        var perm = (window.Notification && Notification.permission) || "default";
        card.hidden = perm === "granted" || perm === "denied";
      }
      refresh();
      allow.addEventListener("click", function () {
        try { OneSignal.Notifications.requestPermission(); } catch (e) {}
        setTimeout(refresh, 800);
      });
    });
  }
})();
