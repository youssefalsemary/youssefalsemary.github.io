// حبر وعقل — القنوات مقسّمة على المواد، وكل مادة فيها قنواتها وفيديوهاتها
(function () {
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var list = document.getElementById("subjects-list");
  if (!list) return;

  var THUMB = function (id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; };
  var EMBED = function (id) {
    return "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
  };

  var SUBJECTS = {
    arabic: { name: "اللغة العربية", sub: "تانية بكالوريا ٢٠٢٧" },
    english: { name: "اللغة الإنجليزية", sub: "تانية بكالوريا ٢٠٢٧" }
  };
  var SUBJECT_ORDER = ["arabic", "english"];

  var LESSON_TYPES = {};

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function arNum(n) {
    return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; });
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

  function playerFor(card, video) {
    var player = card.querySelector(".player");
    var iframe = document.createElement("iframe");
    iframe.src = EMBED(video.id);
    iframe.title = video.title || "";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    player.textContent = "";
    player.appendChild(iframe);
    card.querySelectorAll(".video-chip").forEach(function (chip) {
      chip.setAttribute("aria-current", chip.dataset.video === video.id ? "true" : "false");
    });
  }

  function posterButton(video, label) {
    var b = el("button", "player-poster");
    b.type = "button";
    b.setAttribute("aria-label", label);
    var img = document.createElement("img");
    img.src = THUMB(video.id);
    img.alt = "";
    img.loading = "lazy";
    var play = el("span", "play-icon", "▶");
    play.setAttribute("aria-hidden", "true");
    b.appendChild(img);
    b.appendChild(play);
    return b;
  }

  function withOneSignal(cb) {
    if (window.OneSignal && window.OneSignal.User) { cb(window.OneSignal); return; }
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(function (OneSignal) { cb(OneSignal); });
  }

  function followButton(ch) {
    var b = el("button", "follow-btn", "متابعة");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", "متابعة " + ch.name);
    var tagKey = "ch_" + ch.id;

    function paint(on) {
      b.classList.toggle("is-following", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "بتتابع ✓" : "متابعة";
    }
    function flash(msg) {
      var old = b.textContent;
      b.textContent = msg;
      setTimeout(function () { b.textContent = old; }, 2600);
    }

    withOneSignal(function (OneSignal) {
      Promise.resolve(OneSignal.User.getTags()).then(function (tags) {
        if (tags && tags[tagKey] === "1") paint(true);
      }).catch(function () {});
    });

    b.addEventListener("click", function () {
      if (b.classList.contains("is-following")) {
        withOneSignal(function (OneSignal) {
          Promise.resolve(OneSignal.User.removeTag(tagKey)).then(function () { paint(false); }).catch(function () { flash("تعذّر الإلغاء"); });
        });
        return;
      }
      withOneSignal(function (OneSignal) {
        var ask = OneSignal.Notifications.permission === true
          ? Promise.resolve(true)
          : OneSignal.Notifications.requestPermission();
        Promise.resolve(ask).then(function (granted) {
          if (!granted) { flash("لازم تسمح بالإشعارات"); return; }
          return Promise.resolve(OneSignal.User.addTag(tagKey, "1")).then(function () { paint(true); });
        }).catch(function () { flash("تعذّر التشغيل"); });
      });
    });
    return b;
  }

  function setupNotifyBar() {
    var bar = document.getElementById("notify-bar");
    if (!bar) return;
    var KEY = "hwa-notify-dismissed";
    var allow = document.getElementById("notify-allow");
    var later = document.getElementById("notify-later");
    function hide() { bar.hidden = true; }
    withOneSignal(function (OneSignal) {
      if (OneSignal.Notifications.permission === true) return;
      if (localStorage.getItem(KEY) === "1") return;
      bar.hidden = false;
    });
    if (later) later.addEventListener("click", function () { localStorage.setItem(KEY, "1"); hide(); });
    if (allow) allow.addEventListener("click", function () {
      withOneSignal(function (OneSignal) {
        Promise.resolve(OneSignal.Notifications.requestPermission()).then(function (granted) {
          if (granted) { hide(); }
          else { allow.textContent = "الإشعارات مقفولة من المتصفح"; }
        }).catch(function () { allow.textContent = "تعذّر التشغيل"; });
      });
    });
  }

  function renderChannel(ch) {
    var card = el("article", "channel-card");
    card.dataset.channel = ch.id;
    card.id = ch.id;

    var head = el("header", "channel-head");
    var avatar = document.createElement("img");
    avatar.className = "channel-avatar";
    avatar.src = ch.avatar;
    avatar.alt = "لوجو " + ch.name;
    avatar.loading = "lazy";
    avatar.width = 54;
    avatar.height = 54;
    var titles = el("div", "channel-titles");
    titles.appendChild(el("h3", "channel-name", ch.name));
    if (ch.handle) {
      var link = el("a", "channel-handle", ch.handle);
      link.href = ch.url || ("https://www.youtube.com/" + ch.handle);
      link.target = "_blank";
      link.rel = "noopener";
      titles.appendChild(link);
    }
    var vids = ch.videos || [];
    titles.appendChild(el("p", "channel-count", videoWord(vids.length)));
    head.appendChild(avatar);
    head.appendChild(titles);
    head.appendChild(followButton(ch));
    card.appendChild(head);

    var videos = vids.slice(0, 6);
    var player = el("div", "player");
    if (videos.length) {
      var first = videos[0];
      var poster = posterButton(first, "شغّل " + (first.title || "الفيديو"));
      poster.addEventListener("click", function () { playerFor(card, first); });
      player.appendChild(poster);
    }
    card.appendChild(player);

    if (videos.length) {
      var ul = el("ul", "video-list");
      videos.forEach(function (v) {
        var li = document.createElement("li");
        var chip = el("button", "video-chip");
        chip.type = "button";
        chip.dataset.video = v.id;
        chip.setAttribute("aria-current", "false");
        var thumb = document.createElement("img");
        thumb.src = THUMB(v.id);
        thumb.alt = "";
        thumb.loading = "lazy";
        chip.appendChild(thumb);
        var text = el("span", null, v.title || "");
        var kind = LESSON_TYPES[v.id];
        if (kind) {
          var tag = el("em", "type-tag", kind);
          text.appendChild(tag);
        }
        chip.appendChild(text);
        chip.addEventListener("click", function () { playerFor(card, v); });
        li.appendChild(chip);
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }
    return card;
  }

  function sortChannels(chs) {
    return chs.slice().sort(function (a, b) {
      var d = (b.videos || []).length - (a.videos || []).length;
      if (d !== 0) return d;
      return String(a.name).localeCompare(String(b.name), "ar");
    });
  }

  var subjects = {};   // key -> {details, listEl, channels, rendered}

  var TYPE_ORDER = ["نحو", "بلاغة", "أدب وقصص", "نصوص وقراءة", "مراجعات"];

  function typesIn(channels) {
    var seen = [];
    channels.forEach(function (ch) {
      (ch.videos || []).forEach(function (v) {
        var k = LESSON_TYPES[v.id];
        if (k && seen.indexOf(k) === -1) seen.push(k);
      });
    });
    return TYPE_ORDER.filter(function (t) { return seen.indexOf(t) !== -1; })
      .concat(seen.filter(function (t) { return TYPE_ORDER.indexOf(t) === -1; }));
  }

  function applyFilter(key) {
    var s = subjects[key];
    if (!s) return;
    var f = s.filter || null;
    s.listEl.querySelectorAll(".channel-card").forEach(function (card) {
      var shown = 0;
      card.querySelectorAll(".video-chip").forEach(function (chip) {
        var ok = !f || LESSON_TYPES[chip.dataset.video] === f;
        chip.hidden = !ok;
        if (ok) shown++;
      });
      card.hidden = shown === 0;
    });
    var empty = s.listEl.querySelector(".filter-empty");
    if (f && s.listEl.querySelectorAll(".channel-card:not([hidden])").length === 0) {
      if (!empty) s.listEl.appendChild(el("p", "filter-empty loading", "مفيش فيديو من النوع ده في القنوات دي."));
    } else if (empty) {
      empty.remove();
    }
  }

  function filterBar(key, types) {
    var wrap = el("div", "type-filter");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "تصفية حسب نوع الدرس");
    var opts = ["كل الدروس"].concat(types);
    opts.forEach(function (t) {
      var b = el("button", "type-chip" + (t === "كل الدروس" ? " is-on" : ""), t);
      b.type = "button";
      b.addEventListener("click", function () {
        subjects[key].filter = (t === "كل الدروس") ? null : t;
        wrap.querySelectorAll(".type-chip").forEach(function (o) {
          o.classList.toggle("is-on", o === b);
        });
        if (!subjects[key].rendered) fill(key);
        applyFilter(key);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function renderSubject(key, channels) {
    var meta = SUBJECTS[key] || { name: key, sub: "" };
    var box = el("details", "subject");
    box.dataset.subject = key;
    var head = el("summary", "subject-head");
    head.appendChild(el("span", "subject-name", meta.name));
    var parts = [];
    if (meta.sub) parts.push(meta.sub);
    parts.push(channelWord(channels.length));
    head.appendChild(el("span", "subject-meta", parts.join(" · ")));
    var caret = el("span", "subject-caret", "▾");
    caret.setAttribute("aria-hidden", "true");
    head.appendChild(caret);
    box.appendChild(head);

    var types = typesIn(channels);
    if (types.length) { box.appendChild(filterBar(key, types)); }

    var inner = el("div", "channels-list");
    box.appendChild(inner);

    subjects[key] = { details: box, listEl: inner, channels: channels, rendered: false };

    box.addEventListener("toggle", function () {
      if (box.open && !subjects[key].rendered) { fill(key); }
    });
    return box;
  }

  function fill(key) {
    var s = subjects[key];
    if (!s || s.rendered) return;
    s.listEl.textContent = "";
    sortChannels(s.channels).forEach(function (ch) { s.listEl.appendChild(renderChannel(ch)); });
    s.rendered = true;
    if (s.filter) applyFilter(key);
  }

  function openChannelFromHash() {
    var id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!id) return;
    var key = null;
    Object.keys(subjects).forEach(function (k) {
      if (subjects[k].channels.some(function (c) { return c.id === id; })) key = k;
    });
    if (!key) return;
    var s = subjects[key];
    s.details.open = true;
    fill(key);
    var card = document.getElementById(id);
    if (card) {
      card.classList.add("is-target");
      setTimeout(function () { card.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120);
    }
  }

  setupNotifyBar();

  Promise.all([
    fetch("data/channels.json", { cache: "no-cache" }).then(function (r) { return r.json(); }),
    fetch("data/lesson-types.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).catch(function () { return {}; })
  ]).then(function (res) {
    var channels = res[0] || [];
    LESSON_TYPES = res[1] || {};

    var bySubject = {};
    channels.forEach(function (ch) {
      var k = ch.subject || "other";
      (bySubject[k] = bySubject[k] || []).push(ch);
    });
    var order = SUBJECT_ORDER.filter(function (k) { return bySubject[k]; });
    Object.keys(bySubject).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });

    list.textContent = "";
    if (!order.length) {
      list.appendChild(el("p", "loading", "مفيش قنوات لسه."));
      return;
    }
    order.forEach(function (k, i) {
      var box = renderSubject(k, bySubject[k]);
      if (i === 0) { box.open = true; }
      list.appendChild(box);
    });
    fill(order[0]);
    openChannelFromHash();
    window.addEventListener("hashchange", openChannelFromHash);
  }).catch(function () {
    list.textContent = "";
    list.appendChild(el("p", "loading", "تعذّر تحميل القنوات. جرّب تحديث الصفحة."));
  });
})();
