/* صفحة الفيديوهات: تبويبات المواد + نوع الدرس + بحث */
(function () {
  "use strict";
  var H = window.HWA;
  var grid = document.getElementById("video-grid");
  var subjChips = document.getElementById("subject-chips");
  var typeChips = document.getElementById("type-chips");
  var searchWrap = document.getElementById("search-wrap");
  var search = document.getElementById("search");

  var TYPE_ORDER = ["نحو", "بلاغة", "أدب وقصص", "نصوص وقراءة", "مراجعات"];
  var state = { subject: "all", type: "all", q: "" };

  if (new URLSearchParams(location.search).get("search") === "1") {
    searchWrap.hidden = false;
    setTimeout(function () { search.focus(); }, 300);
  }

  function card(v) {
    var a = H.el("a", "video-card");
    a.href = "player.html?v=" + encodeURIComponent(v.id);
    var thumb = H.el("div", "thumb");
    var img = document.createElement("img");
    img.src = H.THUMB(v.id);
    img.alt = v.title;
    img.loading = "lazy";
    thumb.appendChild(img);
    var play = H.el("span", "play");
    play.innerHTML = H.icon("play");
    thumb.appendChild(play);
    a.appendChild(thumb);

    var body = H.el("div", "video-body");
    body.appendChild(H.el("p", "video-title", v.title || "فيديو"));
    var meta = H.el("div", "video-meta");
    if (v.type) meta.appendChild(H.el("span", "badge soft", v.type));
    if (v.channel.avatar) {
      var av = document.createElement("img");
      av.src = v.channel.avatar;
      av.alt = "";
      av.loading = "lazy";
      meta.appendChild(av);
    }
    meta.appendChild(H.el("span", null, v.channel.name));
    body.appendChild(meta);
    a.appendChild(body);
    return a;
  }

  function render(d) {
    var list = d.videos.filter(function (v) {
      if (state.subject !== "all" && v.channel.subject !== state.subject) return false;
      if (state.type !== "all" && v.type !== state.type) return false;
      if (state.q) {
        var hay = (v.title + " " + v.channel.name + " " + (v.type || "")).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    });

    grid.textContent = "";
    if (!list.length) {
      var e = H.el("div", "empty");
      e.innerHTML = H.icon("video") + "<strong>مفيش نتايج</strong><span>جرّب مادة تانية أو كلمة بحث تانية.</span>";
      grid.appendChild(e);
      return;
    }
    list.forEach(function (v) { grid.appendChild(card(v)); });
  }

  H.loadData().then(function (d) {
    var subjects = H.subjectsOf(d.channels);
    var opts = [{ key: "all", name: "الكل" }].concat(subjects.map(function (k) {
      return H.subjectMeta(k, d.channels);
    }));
    opts.forEach(function (o, i) {
      var b = H.el("button", "chip" + (i === 0 ? " is-on" : ""), o.name);
      b.type = "button";
      b.addEventListener("click", function () {
        state.subject = o.key;
        subjChips.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-on", c === b); });
        render(d);
      });
      subjChips.appendChild(b);
    });

    var types = [];
    d.videos.forEach(function (v) {
      if (v.type && types.indexOf(v.type) === -1) types.push(v.type);
    });
    types = TYPE_ORDER.filter(function (t) { return types.indexOf(t) !== -1; })
      .concat(types.filter(function (t) { return TYPE_ORDER.indexOf(t) === -1; }));
    if (types.length) {
      typeChips.hidden = false;
      [{ key: "all", name: "كل الأنواع" }].concat(types.map(function (t) { return { key: t, name: t }; }))
        .forEach(function (o, i) {
          var b = H.el("button", "chip" + (i === 0 ? " is-on" : ""), o.name);
          b.type = "button";
          b.addEventListener("click", function () {
            state.type = o.key;
            typeChips.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("is-on", c === b); });
            render(d);
          });
          typeChips.appendChild(b);
        });
    }

    search.addEventListener("input", function () {
      state.q = search.value.trim();
      render(d);
    });

    render(d);
  }).catch(function () {
    grid.textContent = "";
    var e = H.el("div", "empty");
    e.innerHTML = H.icon("info") + "<strong>تعذّر التحميل</strong><span>اتأكد من النت وجرّب تحديث الصفحة.</span>";
    grid.appendChild(e);
  });
})();
