// حبر وعقل — عرض القنوات والفيديوهات
(function () {
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var list = document.getElementById("channels-list");
  if (!list) return;

  var THUMB = function (id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; };
  var EMBED = function (id) {
    return "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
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

  function renderChannel(ch) {
    var card = el("article", "channel-card");
    card.dataset.channel = ch.id;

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
    if (ch.handle) titles.appendChild(el("p", "channel-handle", ch.handle));
    head.appendChild(avatar);
    head.appendChild(titles);
    // مكان زرار المتابعة — بيتضاف في مرحلة الإشعارات
    head.appendChild(el("div", "follow-slot"));
    card.appendChild(head);

    var videos = (ch.videos || []).slice(0, 6);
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
        chip.appendChild(el("span", null, v.title || ""));
        chip.addEventListener("click", function () { playerFor(card, v); });
        li.appendChild(chip);
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }
    return card;
  }

  fetch("data/channels.json", { cache: "no-cache" })
    .then(function (r) {
      if (!r.ok) throw new Error("channels " + r.status);
      return r.json();
    })
    .then(function (channels) {
      list.textContent = "";
      if (!channels.length) {
        list.appendChild(el("p", "loading", "مفيش قنوات لسه."));
        return;
      }
      channels.forEach(function (ch) { list.appendChild(renderChannel(ch)); });
    })
    .catch(function () {
      list.textContent = "";
      list.appendChild(el("p", "loading", "تعذّر تحميل القنوات. جرّب تحديث الصفحة."));
    });
})();
