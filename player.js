/* مشغل الفيديو: فيديو واحد + باقي فيديوهات نفس القناة */
(function () {
  "use strict";
  var H = window.HWA;
  var page = document.getElementById("player-page");
  var vid = new URLSearchParams(location.search).get("v");

  function notFound(msg) {
    page.textContent = "";
    var e = H.el("div", "empty");
    e.innerHTML = H.icon("video") + "<strong>مفيش فيديو</strong><span>" + (msg || "الفيديو ده مش موجود.") + "</span>";
    var a = H.el("a", "btn btn-primary", "كل الفيديوهات");
    a.href = "videos.html";
    e.appendChild(a);
    page.appendChild(e);
  }

  if (!vid) { notFound("افتح فيديو من صفحة الفيديوهات."); return; }

  H.loadData().then(function (d) {
    var video = null;
    d.videos.forEach(function (v) { if (v.id === vid) video = v; });
    if (!video) { notFound(); return; }

    document.title = (video.title || "فيديو") + " | حبر وعقل";
    page.textContent = "";

    var frame = H.el("div", "player-frame");
    var iframe = document.createElement("iframe");
    iframe.src = H.EMBED(video.id);
    iframe.title = video.title || "فيديو";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);
    page.appendChild(frame);

    var info = H.el("section", "card card-pad");
    info.style.marginTop = "14px";
    info.appendChild(H.el("h1", "video-title", video.title || "فيديو"));
    var meta = H.el("div", "video-meta");
    if (video.type) meta.appendChild(H.el("span", "badge soft", video.type));
    meta.appendChild(H.el("span", null, video.channel.name));
    info.appendChild(meta);

    var chRow = H.el("div", "row");
    chRow.style.marginTop = "12px";
    chRow.style.cursor = "default";
    var av = document.createElement("img");
    av.src = video.channel.avatar;
    av.alt = "";
    av.className = "channel-avatar";
    av.style.width = "40px";
    av.style.height = "40px";
    chRow.appendChild(av);
    var grow = H.el("div", "rgrow");
    grow.appendChild(H.el("span", "rtitle", video.channel.name));
    grow.appendChild(H.el("span", "rsub", video.channel.handle || ""));
    chRow.appendChild(grow);

    var follow = H.el("button", "follow-btn" + (H.follow.is(video.channel.id) ? " is-on" : ""),
      H.follow.is(video.channel.id) ? "متابع" : "متابعة");
    follow.type = "button";
    follow.addEventListener("click", function () {
      var on = !H.follow.is(video.channel.id);
      H.follow.set(video.channel.id, on);
      follow.classList.toggle("is-on", on);
      follow.textContent = on ? "متابع" : "متابعة";
      H.toast(on ? "هيوصلك كل جديد من " + video.channel.name : "لغينا المتابعة");
    });
    chRow.appendChild(follow);
    info.appendChild(chRow);
    page.appendChild(info);

    // باقي فيديوهات نفس القناة
    var rest = (video.channel.videos || []).filter(function (v) { return v.id !== video.id; });
    if (rest.length) {
      var sec = H.el("section", "section");
      sec.style.marginTop = "18px";
      var head = H.el("div", "section-head");
      head.appendChild(H.el("h2", "section-title", "المزيد من " + video.channel.name));
      sec.appendChild(head);
      var list = H.el("div", "video-grid");
      rest.forEach(function (v) {
        var a = H.el("a", "video-card");
        a.href = "player.html?v=" + encodeURIComponent(v.id);
        var thumb = H.el("div", "thumb");
        var img = document.createElement("img");
        img.src = H.THUMB(v.id);
        img.alt = v.title || "";
        img.loading = "lazy";
        thumb.appendChild(img);
        var play = H.el("span", "play");
        play.innerHTML = H.icon("play");
        thumb.appendChild(play);
        a.appendChild(thumb);
        var body = H.el("div", "video-body");
        body.appendChild(H.el("p", "video-title", v.title || "فيديو"));
        a.appendChild(body);
        list.appendChild(a);
      });
      sec.appendChild(list);
      page.appendChild(sec);
    }
  }).catch(function () { notFound("اتأكد من النت وجرّب تحديث الصفحة."); });
})();
