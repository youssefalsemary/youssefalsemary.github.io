/* صفحة المواد: كل مادة فيها قنواتها، وكل قناة فيها فيديوهاتها + زرار متابعة */
(function () {
  "use strict";
  var H = window.HWA;
  var root = document.getElementById("subjects-list");
  var TYPE_ORDER = ["نحو", "بلاغة", "أدب وقصص", "نصوص وقراءة", "مراجعات"];
  var subjects = {};

  function playerFor(card, video) {
    var holder = card.querySelector(".player-frame");
    var iframe = document.createElement("iframe");
    iframe.src = H.EMBED(video.id);
    iframe.title = video.title || "";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    holder.textContent = "";
    holder.appendChild(iframe);
    card.querySelectorAll(".video-chip").forEach(function (chip) {
      chip.setAttribute("aria-current", chip.dataset.video === video.id ? "true" : "false");
    });
    var meta = card.querySelector("[data-now-playing]");
    if (meta) meta.textContent = video.title || "";
  }

  function posterButton(video) {
    var b = H.el("button", "player-poster");
    b.type = "button";
    b.setAttribute("aria-label", "شغّل " + (video.title || "الفيديو"));
    var img = document.createElement("img");
    img.src = H.THUMB(video.id);
    img.alt = "";
    img.loading = "lazy";
    b.appendChild(img);
    var play = H.el("span", "play");
    play.innerHTML = H.icon("play");
    b.appendChild(play);
    return b;
  }

  function followButton(ch) {
    var on = H.follow.is(ch.id);
    var b = H.el("button", "follow-btn" + (on ? " is-on" : ""), on ? "متابع" : "متابعة");
    b.type = "button";
    b.addEventListener("click", function () {
      var next = !H.follow.is(ch.id);
      H.follow.set(ch.id, next);
      b.classList.toggle("is-on", next);
      b.textContent = next ? "متابع" : "متابعة";
      H.toast(next ? "هيوصلك كل جديد من " + ch.name : "لغينا المتابعة");
    });
    return b;
  }

  function channelCard(ch, types) {
    var card = H.el("article", "channel-card");
    card.dataset.channel = ch.id;
    card.id = ch.id;

    var head = H.el("header", "channel-head");
    var avatar = document.createElement("img");
    avatar.className = "channel-avatar";
    avatar.src = ch.avatar;
    avatar.alt = "لوجو " + ch.name;
    avatar.loading = "lazy";
    head.appendChild(avatar);

    var titles = H.el("div", "channel-titles");
    titles.appendChild(H.el("h3", "channel-name", ch.name));
    if (ch.handle) {
      var link = H.el("a", "channel-handle", ch.handle);
      link.href = ch.url || ("https://www.youtube.com/" + ch.handle);
      link.target = "_blank";
      link.rel = "noopener";
      titles.appendChild(link);
    }
    var vids = ch.videos || [];
    titles.appendChild(H.el("p", "channel-count", H.videoWord(vids.length)));
    head.appendChild(titles);
    head.appendChild(followButton(ch));
    card.appendChild(head);

    var list = vids.slice(0, 6);
    var frame = H.el("div", "player-frame");
    if (list.length) {
      var poster = posterButton(list[0]);
      poster.addEventListener("click", function () { playerFor(card, list[0]); });
      frame.appendChild(poster);
    }
    card.appendChild(frame);

    if (list.length) {
      var ul = H.el("ul", "video-list");
      list.forEach(function (v) {
        var li = document.createElement("li");
        var chip = H.el("button", "video-chip");
        chip.type = "button";
        chip.dataset.video = v.id;
        chip.setAttribute("aria-current", "false");
        var thumb = document.createElement("img");
        thumb.src = H.THUMB(v.id);
        thumb.alt = "";
        thumb.loading = "lazy";
        chip.appendChild(thumb);
        var text = H.el("span", null, v.title || "");
        var kind = types[v.id];
        if (kind) text.appendChild(H.el("em", "type-tag", kind));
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

  function typesIn(channels, types) {
    var seen = [];
    channels.forEach(function (ch) {
      (ch.videos || []).forEach(function (v) {
        var k = types[v.id];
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
        var ok = !f || s.types[chip.dataset.video] === f;
        chip.hidden = !ok;
        if (ok) shown++;
      });
      card.hidden = shown === 0;
    });
    var empty = s.listEl.querySelector(".filter-empty");
    var visible = s.listEl.querySelectorAll(".channel-card:not([hidden])").length;
    if (f && visible === 0) {
      if (!empty) s.listEl.appendChild(H.el("p", "empty", "مفيش فيديو من النوع ده في القنوات دي."));
    } else if (empty) {
      empty.remove();
    }
  }

  function filterBar(key, types) {
    var wrap = H.el("div", "type-filter");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "تصفية حسب نوع الدرس");
    ["كل الدروس"].concat(types).forEach(function (t) {
      var b = H.el("button", "type-chip" + (t === "كل الدروس" ? " is-on" : ""), t);
      b.type = "button";
      b.addEventListener("click", function () {
        subjects[key].filter = (t === "كل الدروس") ? null : t;
        wrap.querySelectorAll(".type-chip").forEach(function (o) { o.classList.toggle("is-on", o === b); });
        if (!subjects[key].rendered) fill(key);
        applyFilter(key);
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function renderSubject(key, channels, types) {
    var meta = H.subjectMeta(key, channels);
    var box = H.el("details", "subject");
    box.dataset.subject = key;
    box.id = "subj-" + key;

    var head = H.el("summary", "subject-head");
    head.appendChild(H.el("span", "subject-name", meta.name));
    var parts = [];
    if (meta.sub) parts.push(meta.sub);
    parts.push(H.channelWord(channels.length));
    head.appendChild(H.el("span", "subject-meta", parts.join(" · ")));
    var caret = H.el("span", "subject-caret");
    caret.innerHTML = H.icon("caret");
    head.appendChild(caret);
    box.appendChild(head);

    var listTypes = typesIn(channels, types);
    if (listTypes.length) box.appendChild(filterBar(key, listTypes));

    var inner = H.el("div", "channels-list");
    box.appendChild(inner);

    subjects[key] = { details: box, listEl: inner, channels: channels, rendered: false, types: types };

    box.addEventListener("toggle", function () {
      if (box.open && !subjects[key].rendered) fill(key);
    });
    return box;
  }

  function fill(key) {
    var s = subjects[key];
    if (!s || s.rendered) return;
    s.listEl.textContent = "";
    sortChannels(s.channels).forEach(function (ch) {
      s.listEl.appendChild(channelCard(ch, s.types));
    });
    s.rendered = true;
    if (s.filter) applyFilter(key);
  }

  function openFromHash() {
    var id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!id) return;
    var key = null;
    if (subjects[id]) key = id;
    Object.keys(subjects).forEach(function (k) {
      if (subjects[k].channels.some(function (c) { return c.id === id; })) key = k;
    });
    if (!key) return;
    var s = subjects[key];
    s.details.open = true;
    fill(key);
    var target = document.getElementById(id) || s.details;
    setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
  }

  H.loadData().then(function (d) {
    root.textContent = "";
    var bySubject = {};
    d.channels.forEach(function (ch) {
      var k = ch.subject || "other";
      (bySubject[k] = bySubject[k] || []).push(ch);
    });
    var order = H.subjectsOf(d.channels).filter(function (k) { return bySubject[k]; });
    Object.keys(bySubject).forEach(function (k) {
      if (order.indexOf(k) === -1) order.push(k);
    });
    if (!order.length) {
      root.appendChild(H.el("p", "empty", "مفيش قنوات لسه."));
      return;
    }
    order.forEach(function (k, i) {
      var box = renderSubject(k, bySubject[k], d.types);
      if (i === 0) box.open = true;
      root.appendChild(box);
    });
    fill(order[0]);
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }).catch(function () {
    root.textContent = "";
    root.appendChild(H.el("p", "empty", "تعذّر تحميل القنوات. جرّب تحديث الصفحة."));
  });
})();
