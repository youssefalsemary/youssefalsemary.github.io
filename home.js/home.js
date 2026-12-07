/* الصفحة الرئيسية: فيديوهات مختارة + المواد + شريط الإشعارات */
(function () {
  "use strict";
  var H = window.HWA;

  // مراحل لسه مش متاحة
  document.querySelectorAll("[data-soon]").forEach(function (b) {
    b.addEventListener("click", function () {
      H.toast("قسم " + b.dataset.soon + " لسه بنجهّزه");
    });
  });

  // ---------- فيديوهات مختارة ----------
  var rail = document.getElementById("video-rail");

  function videoCard(v) {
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
    body.appendChild(H.el("p", "video-title", v.title));
    var meta = H.el("div", "video-meta");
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

  H.loadData().then(function (d) {
    rail.textContent = "";
    // فيديو أول من كل قناة، مع تفضيل القنوات المثبّتة، وبعدين الأحدث
    var picks = [];
    d.channels.forEach(function (ch) {
      var v = (ch.videos || [])[0];
      if (v) picks.push({ id: v.id, title: v.title || "", channel: ch });
    });
    picks = picks.slice(0, 12);
    if (!picks.length) {
      rail.appendChild(H.el("p", "empty", "مفيش فيديوهات لسه."));
      return;
    }
    picks.forEach(function (v) { rail.appendChild(videoCard(v)); });

    // ---------- المواد ----------
    var list = document.getElementById("subject-list");
    list.textContent = "";
    var order = H.subjectsOf(d.channels);
    order.forEach(function (key) {
      var chs = d.channels.filter(function (c) { return c.subject === key; });
      var meta = H.subjectMeta(key, d.channels);
      var videos = chs.reduce(function (n, c) { return n + (c.videos || []).length; }, 0);
      var a = H.el("a", "row");
      a.href = "channels.html#" + encodeURIComponent(key);
      a.innerHTML = '<span class="ri">' + H.icon("book") + "</span>" +
        '<span class="rgrow"><span class="rtitle">' + meta.name + "</span>" +
        '<span class="rsub">' + H.channelWord(chs.length) + " · " + H.videoWord(videos) + "</span></span>" +
        '<span class="rchev">' + H.icon("chevron") + "</span>";
      list.appendChild(a);
    });
  }).catch(function () {
    rail.textContent = "";
    rail.appendChild(H.el("p", "empty", "تعذّر تحميل الفيديوهات. جرّب تحديث الصفحة."));
  });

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
      try { OneSignal.Notifications.addEventListener("permissionChange", refresh); } catch (e) {}
    });
  }
})();
