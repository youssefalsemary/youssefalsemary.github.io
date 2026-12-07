// حبر وعقل — صفحة الحساب: تليفون + باسورد
(function () {
  var API = "https://hwa-auth.7aooa6.workers.dev";
  var TOKEN_KEY = "hwa-token";
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var mode = "signup";
  var tabSignup = document.getElementById("tab-signup");
  var tabLogin = document.getElementById("tab-login");
  var nameField = document.getElementById("name-field");
  var submit = document.getElementById("submit");
  var form = document.getElementById("form");
  var msg = document.getElementById("msg");
  var who = document.getElementById("who");
  var whoPhone = document.getElementById("who-phone");
  var authForms = document.getElementById("auth-forms");

  function say(text, kind) {
    msg.className = "msg " + (kind || "err");
    msg.textContent = text;
  }
  function clearMsg() { msg.className = "msg"; msg.textContent = ""; }

  var ERRORS = {
    phone_invalid: "الرقم مش مظبوط. اكتب رقم مصري 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015.",
    password_short: "الباسورد لازم 8 حروف أو أرقام على الأقل.",
    password_long: "الباسورد طويل جدًا.",
    phone_taken: "الرقم ده معمول بيه حساب قبل كده. جرّب تدخل.",
    wrong_credentials: "الرقم أو الباسورد غلط.",
    rate_limited: "محاولات كتير. استنى 10 دقايق وجرّب تاني.",
    network: "مفيش اتصال بالسيرفر. اتأكد من النت وجرّب تاني.",
    server_error: "حصلت مشكلة عندنا. جرّب تاني بعد شوية."
  };
  function errText(code) { return ERRORS[code] || ERRORS.server_error; }

  function setMode(next) {
    mode = next;
    clearMsg();
    var signup = next === "signup";
    tabSignup.classList.toggle("is-on", signup);
    tabLogin.classList.toggle("is-on", !signup);
    nameField.style.display = signup ? "" : "none";
    submit.textContent = signup ? "اعمل الحساب" : "دخول";
    document.getElementById("password").setAttribute("autocomplete", signup ? "new-password" : "current-password");
  }

  function showUser(user) {
    whoPhone.textContent = user.phone;
    who.classList.add("is-on");
    authForms.style.display = "none";
  }
  function showForms() {
    who.classList.remove("is-on");
    authForms.style.display = "";
  }

  function call(path, body) {
    var opts = { method: body ? "POST" : "GET", headers: {} };
    if (body) {
      opts.headers["content-type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    var token = localStorage.getItem(TOKEN_KEY);
    if (token) opts.headers["authorization"] = "Bearer " + token;
    return fetch(API + path, opts).then(function (r) {
      return r.json().catch(function () { return { error: "server_error" }; }).then(function (data) {
        return { ok: r.ok, data: data };
      });
    }).catch(function () { return { ok: false, data: { error: "network" } }; });
  }

  tabSignup.addEventListener("click", function () { setMode("signup"); });
  tabLogin.addEventListener("click", function () { setMode("login"); });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    clearMsg();
    var phone = document.getElementById("phone").value.trim();
    var password = document.getElementById("password").value;
    var name = document.getElementById("name").value.trim();
    if (!phone) { say("اكتب رقم التليفون."); return; }
    if (password.length < 8) { say(ERRORS.password_short); return; }
    submit.disabled = true;
    submit.textContent = "لحظة…";
    var path = mode === "signup" ? "/signup" : "/login";
    var payload = mode === "signup" ? { phone: phone, password: password, name: name } : { phone: phone, password: password };
    call(path, payload).then(function (res) {
      submit.disabled = false;
      submit.textContent = mode === "signup" ? "اعمل الحساب" : "دخول";
      if (res.ok && res.data.token) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        showUser(res.data.user);
        say(mode === "signup" ? "تم إنشاء الحساب. أهلاً بيك." : "أهلاً بيك تاني.", "ok");
      } else {
        say(errText(res.data && res.data.error));
      }
    });
  });

  document.getElementById("logout").addEventListener("click", function () {
    call("/logout", {}).then(function () {
      localStorage.removeItem(TOKEN_KEY);
      showForms();
      setMode("login");
      say("تم تسجيل الخروج.", "ok");
    });
  });

  var token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    call("/me").then(function (res) {
      if (res.ok && res.data.user) { showUser(res.data.user); }
      else { localStorage.removeItem(TOKEN_KEY); }
    });
  }
})();
