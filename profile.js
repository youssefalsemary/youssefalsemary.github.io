/* تعديل البيانات: الاسم بس، والتليفون والإيميل للعرض */
(function () {
  "use strict";
  var H = window.HWA;
  var form = document.getElementById("profile-form");
  var msg = document.getElementById("msg");
  var name = document.getElementById("p-name");
  var phone = document.getElementById("p-phone");
  var email = document.getElementById("p-email");

  function say(text, kind) {
    msg.className = "msg " + (kind || "err");
    msg.textContent = text;
  }

  if (!H.api.getToken()) {
    location.replace("account.html");
    return;
  }

  H.api.call("/me").then(function (res) {
    if (!res.ok || !res.data.user) { location.replace("account.html"); return; }
    var u = res.data.user;
    name.value = u.name || "";
    phone.value = u.phone || "—";
    email.value = u.email || "—";
    document.getElementById("who-id").textContent = u.id ? "ID: " + u.id : "";
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var v = name.value.trim();
    if (v.length < 2) { say("اكتب اسمك (حرفين على الأقل)."); return; }
    var btn = document.getElementById("save");
    btn.disabled = true;
    H.api.call("/update-profile", { name: v }).then(function (res) {
      btn.disabled = false;
      if (res.ok) { say("تم حفظ التعديلات.", "ok"); H.toast("تم الحفظ"); }
      else say("ماحصلش حفظ. جرّب تاني.");
    });
  });
})();
