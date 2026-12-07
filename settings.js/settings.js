/* الإعدادات: المظهر + الإشعارات */
(function () {
  "use strict";
  var H = window.HWA;
  var picker = document.getElementById("theme-picker");
  var toggle = document.getElementById("notify-toggle");
  var state = document.getElementById("perm-state");

  function stored() {
    try { return localStorage.getItem("hwa-theme") || "dark"; } catch (e) { return "dark"; }
  }
  function paint() {
    var cur = stored();
    picker.querySelectorAll(".theme-opt").forEach(function (b) {
      b.classList.toggle("is-on", b.dataset.mode === cur);
    });
  }
  picker.addEventListener("click", function (ev) {
    var b = ev.target.closest(".theme-opt");
    if (!b) return;
    H.theme.set(b.dataset.mode);
    paint();
    H.toast(b.dataset.mode === "light" ? "الوضع الفاتح" : b.dataset.mode === "dark" ? "الوضع الداكن" : "تلقائي حسب النظام");
  });
  paint();

  function perm() { return (window.Notification && Notification.permission) || "default"; }
  function paintPerm() {
    var p = perm();
    state.textContent = p === "granted" ? "شغالة" : p === "denied" ? "مرفوضة من المتصفح" : "مقفولة";
    toggle.checked = p === "granted";
  }
  paintPerm();

  H.follow.withOneSignal(function (OneSignal) {
    toggle.addEventListener("change", function () {
      if (toggle.checked) {
        try { OneSignal.Notifications.requestPermission(); } catch (e) {}
        setTimeout(paintPerm, 900);
      } else {
        try { OneSignal.Notifications.setSubscription(false); } catch (e) {}
        H.toast("قفلنا إشعارات الموقع");
      }
    });
    try { OneSignal.Notifications.addEventListener("permissionChange", paintPerm); } catch (e) {}
  });
})();
