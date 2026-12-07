/* حبر وعقل — الهيكل المشترك: الشريط العلوي، التنقل السفلي، المظهر، البيانات */
(function () {
  "use strict";

  var THEME_KEY = "hwa-theme";
  var TOKEN_KEY = "hwa-token";
  var API = "https://hwa-auth.7aooa6.workers.dev";
  var THUMB = function (id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; };
  var EMBED = function (id) {
    return "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
  };

  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>',
    materials: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><path d="M9 9v11"/>',
    video: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10.5 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/>',
    files: '<path d="M6 3h7l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M13 3v5h5"/>',
    images: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16.5 15.5 11 7 19.5"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
    bell: '<path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5c0 3.2-1.2 4.6-1.9 5.3-.3.3-.1.9.4.9h14c.5 0 .7-.6.4-.9-.7-.7-1.9-2.1-1.9-5.3A5.5 5.5 0 0 0 12 3.5z"/><path d="M10 18.2a2.2 2.2 0 0 0 4 0"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    back: '<path d="M9.5 5 16 12l-6.5 7"/>',
    chevron: '<path d="M14.5 5 8 12l6.5 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    download: '<path d="M12 4v10"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7 7.5 20h9L17.5 7"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    whatsapp: '<path d="M4 20l1.4-4A8 8 0 1 1 12 20a8 8 0 0 1-4-1z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5.6 0 1-.5 1-1l-1.4-.9-1.2.7c-1-.4-1.8-1.2-2.2-2.2l.7-1.2L10.5 9c-.5 0-1 .5-1.5.5z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 8h.01"/>',
    shield: '<path d="M12 3.5 5 6v6c0 4 3 7 7 8.5 4-1.5 7-4.5 7-8.5V6z"/>',
    logout: '<path d="M15 5.5V4H5v16h10v-1.5"/><path d="M10 12h10"/><path d="m17 8.5 3.5 3.5L17 15.5"/>',
    graduation: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3v-5"/>',
    book: '<path d="M12 6.5C10.5 5 8.5 4.5 5 4.5v13c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2v-13c-3.5 0-5.5.5-7 2z"/><path d="M12 6.5v13"/>',
    school: '<path d="M3 20.5h18"/><path d="M5.5 20.5V9L12 5l6.5 4v11.5"/><path d="M9.5 20.5v-5h5v5"/>',
    caret: '<path d="m6 9.5 6 6 6-6"/>',
    medal: '<circle cx="12" cy="14.5" r="4.3"/><path d="M8.6 10.4 6 3.5h12l-2.6 6.9"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 17v-5M12.5 17V8M17 17v-3"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c1-3.2 3.2-4.8 5.5-4.8s4.5 1.6 5.5 4.8"/><path d="M16 6.2a3 3 0 0 1 0 5.6"/><path d="M17.5 14.6c2 .6 3.2 2.1 3.8 4.4"/>'
  };

  function icon(name, cls) {
    var p = ICONS[name] || "";
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" class="' + (cls || "") + '" aria-hidden="true">' + p + "</svg>";
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function arNum(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function arCount(n) {
    if (n === 1) return "واحد";
    if (n === 2) return "اتنين";
    if (n >= 3 && n <= 10) return arNum(n);
    return arNum(n);
  }
  function videoWord(n) {
    if (n === 1) return "فيديو واحد";
    if (n === 2) return "فيديوهان";
    if (n >= 3 && n <= 10) return arNum(n) + " فيديوهات";
    return arNum(n) + " فيديو";
  }
  function channelWord(n) {
    if (n === 1) return "قناة واحدة";
    if (n === 2) return "قناتان";
    if (n >= 3 && n <= 10) return arNum(n) + " قنوات";
    return arNum(n) + " قناة";
  }

  var toastTimer = null;
  function toast(text) {
    var t = document.querySelector(".toast");
    if (!t) { t = el("div", "toast"); t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = text;
    requestAnimationFrame(function () { t.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  // ---------- المظهر ----------
  function storedTheme() {
    var q = new URLSearchParams(location.search).get("theme");
    if (q === "light" || q === "dark") return q;
    var s = null;
    try { s = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (s === "auto") return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    return s === "light" ? "light" : "dark";
  }
  function applyTheme(mode) {
    var eff = mode === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : mode;
    document.documentElement.dataset.theme = eff;
  }
  function setTheme(mode) {
    try { localStorage.setItem(THEME_KEY, mode); } catch (e) {}
    applyTheme(mode);
  }

  // ---------- الهيكل ----------
  var NAV = [
    { key: "home", href: "index.html", label: "الرئيسية", icon: "home" },
    { key: "materials", href: "channels.html", label: "المواد", icon: "materials" },
    { key: "files", href: "pdfs.html", label: "الملفات", icon: "files" },
    { key: "images", href: "images.html", label: "الصور", icon: "images" },
    { key: "account", href: "account.html", label: "حسابي", icon: "user" }
  ];

  function buildShell() {
    var body = document.body;
    var page = body.dataset.page || "home";
    var title = body.dataset.title || "حبر وعقل";
    var sub = body.dataset.sub || "";
    var back = body.dataset.back === "1";
    var action = body.dataset.action || "";

    var bar = el("header", "topbar");
    var right = el("div");
    if (back) {
      var b = el("button", "icon-btn");
      b.type = "button";
      b.innerHTML = icon("back");
      b.setAttribute("aria-label", "رجوع");
      b.addEventListener("click", function () {
        if (history.length > 1) history.back(); else location.href = "index.html";
      });
      right.appendChild(b);
    } else {
      var m = el("button", "icon-btn");
      m.type = "button";
      m.innerHTML = icon("menu");
      m.setAttribute("aria-label", "القائمة");
      m.addEventListener("click", function () { location.href = "channels.html"; });
      right.appendChild(m);
    }
    var mid = el("div", "topbar-title");
    mid.textContent = title;
    if (sub) { var sm = el("small", null, sub); mid.appendChild(sm); }
    var left = el("div");
    if (action === "bell" || action === "search") {
      var a = document.createElement("a");
      a.className = "icon-btn" + (action === "bell" ? " bell" : "");
      a.href = action === "bell" ? "notifications.html" : "videos.html?search=1";
      a.innerHTML = icon(action === "bell" ? "bell" : "search");
      a.setAttribute("aria-label", action === "bell" ? "الإشعارات" : "بحث");
      if (action === "bell") {
        var dot = el("span", "dot");
        a.appendChild(dot);
      }
      left.appendChild(a);
    }
    bar.appendChild(right);
    bar.appendChild(mid);
    bar.appendChild(left);

    var app = document.querySelector(".app") || body;
    app.insertBefore(bar, app.firstChild);

    document.querySelectorAll("[data-ico]").forEach(function (n) {
      n.innerHTML = icon(n.dataset.ico);
    });

    var nav = el("nav", "bottom-nav");
    nav.setAttribute("aria-label", "التنقل");
    NAV.forEach(function (item) {
      var a = document.createElement("a");
      a.className = "nav-item" + (item.key === page ? " is-on" : "");
      a.href = item.href;
      if (item.key === page) a.setAttribute("aria-current", "page");
      a.innerHTML = icon(item.icon) + "<span>" + item.label + "</span>";
      nav.appendChild(a);
    });
    body.appendChild(nav);

    var foot = document.querySelector(".site-footer");
    if (foot) {
      var y = foot.querySelector("[data-year]");
      if (y) y.textContent = new Date().getFullYear();
    }
  }

  // ---------- الإشعارات (OneSignal) ----------
  function withOneSignal(cb) {
    if (window.OneSignal && window.OneSignal.User) { cb(window.OneSignal); return; }
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(function (OneSignal) { cb(OneSignal); });
  }
  function tagFor(chId) { return "ch_" + chId; }
  function isFollowing(chId) {
    try {
      var raw = localStorage.getItem("hwa-follow");
      var arr = raw ? JSON.parse(raw) : [];
      return arr.indexOf(chId) !== -1;
    } catch (e) { return false; }
  }
  function setFollowing(chId, on) {
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem("hwa-follow") || "[]"); } catch (e) {}
    var i = arr.indexOf(chId);
    if (on && i === -1) arr.push(chId);
    if (!on && i !== -1) arr.splice(i, 1);
    try { localStorage.setItem("hwa-follow", JSON.stringify(arr)); } catch (e) {}
    withOneSignal(function (OneSignal) {
      try {
        OneSignal.User.addTag(tagFor(chId), on ? "1" : "0");
      } catch (e) {}
    });
  }

  // ---------- البيانات ----------
  var cache = null;
  function loadData() {
    if (cache) return Promise.resolve(cache);
    return Promise.all([
      fetch("data/channels.json", { cache: "no-cache" }).then(function (r) { return r.json(); }),
      fetch("data/lesson-types.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).catch(function () { return {}; })
    ]).then(function (res) {
      var channels = res[0] || [];
      var types = res[1] || {};
      var videos = [];
      channels.forEach(function (ch) {
        (ch.videos || []).forEach(function (v) {
          videos.push({ id: v.id, title: v.title || "", channel: ch, type: types[v.id] || "" });
        });
      });
      cache = { channels: channels, types: types, videos: videos };
      return cache;
    });
  }

  function subjectsOf(channels) {
    var seen = [];
    channels.forEach(function (c) {
      if (seen.indexOf(c.subject) === -1) seen.push(c.subject);
    });
    return seen;
  }
  function subjectMeta(key, channels) {
    var ch = channels.filter(function (c) { return c.subject === key; })[0];
    var names = { arabic: "اللغة العربية", english: "اللغة الإنجليزية", physics: "الفيزياء" };
    var subs = { arabic: "تانية بكالوريا ٢٠٢٧", english: "تانية بكالوريا ٢٠٢٧", physics: "تانية بكالوريا ٢٠٢٧" };
    return { key: key, name: names[key] || (ch && ch.subjectName) || key, sub: subs[key] || "" };
  }

  // ---------- الحساب ----------
  function call(path, body) {
    var opts = { method: body ? "POST" : "GET", headers: {} };
    if (body) {
      opts.headers["content-type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    var token = null;
    try { token = localStorage.getItem(TOKEN_KEY); } catch (e) {}
    if (token) opts.headers["authorization"] = "Bearer " + token;
    return fetch(API + path, opts).then(function (r) {
      return r.json().catch(function () { return { error: "server_error" }; }).then(function (data) {
        return { ok: r.ok, data: data };
      });
    }).catch(function () { return { ok: false, data: { error: "network" } }; });
  }
  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }

  window.HWA = {
    icon: icon, el: el, arNum: arNum, arCount: arCount, videoWord: videoWord, channelWord: channelWord,
    toast: toast, theme: { stored: storedTheme, apply: applyTheme, set: setTheme },
    loadData: loadData, subjectsOf: subjectsOf, subjectMeta: subjectMeta,
    THUMB: THUMB, EMBED: EMBED, follow: { is: isFollowing, set: setFollowing, withOneSignal: withOneSignal },
    api: { call: call, getToken: getToken, setToken: setToken }
  };

  applyTheme(storedTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildShell);
  } else {
    buildShell();
  }
})();
