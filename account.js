/* صفحة الحساب: تليفون + باسورد، أو الدخول بحساب جوجل */
(function () {
  "use strict";
  var H = window.HWA;
  var GOOGLE_CLIENT_ID = "398728803064-fgckve8fub7nmpkjlgkqcla98uij1mto.apps.googleusercontent.com";

  var guest = document.getElementById("guest");
  var member = document.getElementById("member");
  var tabLogin = document.getElementById("tab-login");
  var tabSignup = document.getElementById("tab-signup");
  var nameField = document.getElementById("name-field");
  var form = document.getElementById("form");
  var msg = document.getElementById("msg");
  var submit = document.getElementById("submit");
  var mode = "login";

  var ERRORS = {
    phone_invalid: "الرقم مش مظبوط. اكتب رقم مصري ١١ رقم يبدأ بـ ٠١٠ أو ٠١١ أو ٠١٢ أو ٠١٥.",
    password_short: "الباسورد لازم ٨ حروف أو أرقام على الأقل.",
    password_long: "الباسورد طويل جدًا.",
    phone_taken: "الرقم ده معمول بيه حساب قبل كده. جرّب تدخل.",
    wrong_credentials: "الرقم أو الباسورد غلط.",
    google_invalid: "الدخول بجوجل ماقبلش. جرّب تاني.",
    missing_credential: "الدخول بجوجل ماقبلش. جرّب تاني.",
    rate_limited: "محاولات كتير. استنى ١٠ دقايق وجرّب تاني.",
    network: "مفيش اتصال بالسيرفر. اتأكد من النت وجرّب تاني.",
    server_error: "حصلت مشكلة عندنا. جرّب تاني بعد شوية."
  };
  function errText(code) { return ERRORS[code] || ERRORS.server_error; }

  function say(text, kind) {
    msg.className = "msg " + (kind || "err");
    msg.textContent = text;
  }
  function clearMsg() { msg.className = "msg"; msg.textContent = ""; }

  function setMode(next) {
    mode = next;
    clearMsg();
    var signup = next === "signup";
    tabLogin.classList.toggle("is-on", !signup);
    tabSignup.classList.toggle("is-on", signup);
    nameField.hidden = !signup;
    submit.textContent = signup ? "إنشاء الحساب" : "دخول";
    document.getElementById("password").setAttribute("autocomplete", signup ? "new-password" : "current-password");
  }

  function showMember(user) {
    guest.hidden = true;
    member.hidden = false;
    document.getElementById("who-name").textContent = user.name || "مستخدم حبر وعقل";
    document.getElementById("who-id").textContent = user.id ? "ID: " + user.id : "";
    var bits = [];
    if (user.phone) bits.push(user.phone);
    if (user.email) bits.push(user.email);
    document.getElementById("who-contact").textContent = bits.join(" · ");
  }
  function showGuest() {
    member.hidden = true;
    guest.hidden = false;
    setMode("login");
  }

  tabLogin.addEventListener("click", function () { setMode("login"); });
  tabSignup.addEventListener("click", function () { setMode("signup"); });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    clearMsg();
    var phone = document.getElementById("phone").value.trim();
    var password = document.getElementById("password").value;
    var name = document.getElementById("name").value.trim();
    if (!phone) { say("اكتب رقم التليفون."); return; }
    if (password.length < 8) { say(ERRORS.password_short); return; }
    submit.disabled = true;
    var label = submit.textContent;
    submit.textContent = "لحظة…";
    var path = mode === "signup" ? "/signup" : "/login";
    var payload = mode === "signup" ? { phone: phone, password: password, name: name } : { phone: phone, password: password };
    H.api.call(path, payload).then(function (res) {
      submit.disabled = false;
      submit.textContent = label;
      if (res.ok && res.data.token) {
        H.api.setToken(res.data.token);
        showMember(res.data.user || {});
        H.toast(mode === "signup" ? "تم إنشاء الحساب. أهلاً بيك" : "أهلاً بيك تاني");
      } else {
        say(errText(res.data && res.data.error));
      }
    });
  });

  document.getElementById("logout").addEventListener("click", function () {
    H.api.call("/logout", {}).then(function () {
      H.api.setToken(null);
      if (window.google && google.accounts && google.accounts.id) google.accounts.id.disableAutoSelect();
      showGuest();
      say("تم تسجيل الخروج.", "ok");
    });
  });

  document.getElementById("delete-account").addEventListener("click", function () {
    if (!confirm("متأكد إنك عايز تحذف حسابك؟ البيانات هتتشال خالص ومش هترجع.")) return;
    H.api.call("/delete-account", {}).then(function () {
      H.api.setToken(null);
      showGuest();
      say("تم حذف الحساب.", "ok");
    });
  });

  // ---------- جوجل ----------
  function onGoogleCredential(resp) {
    if (!resp || !resp.credential) return;
    clearMsg();
    H.api.call("/google", { credential: resp.credential }).then(function (res) {
      if (res.ok && res.data.token) {
        H.api.setToken(res.data.token);
        showMember(res.data.user || {});
        H.toast("أهلاً بيك");
      } else {
        say(errText(res.data && res.data.error));
      }
    });
  }
  var tries = 0;
  function initGoogle() {
    var btn = document.getElementById("gsi-button");
    if (!btn) return;
    if (!(window.google && google.accounts && google.accounts.id)) {
      tries += 1;
      if (tries < 40) setTimeout(initGoogle, 250);
      return;
    }
    try {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: onGoogleCredential,
        ux_mode: "popup",
        auto_select: false,
        cancel_on_tap_outside: true
      });
      google.accounts.id.renderButton(btn, {
        type: "standard",
        theme: document.documentElement.dataset.theme === "light" ? "outline" : "filled_black",
        size: "large",
        shape: "pill",
        text: "continue_with",
        locale: "ar",
        width: 280
      });
    } catch (e) {
      btn.style.display = "none";
    }
  }

  // ---------- البداية ----------
  var token = H.api.getToken();
  if (!token) {
    showGuest();
  } else {
    H.api.call("/me").then(function (res) {
      if (res.ok && res.data.user) showMember(res.data.user);
      else { H.api.setToken(null); showGuest(); }
    });
  }
  initGoogle();
})();
