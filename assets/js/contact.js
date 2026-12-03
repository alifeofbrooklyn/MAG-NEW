// Contact form: sends without leaving the page and shows the result under the button.
// Without JavaScript the form still posts to /api/contact, which redirects back here
// with ?sent=1 or ?error=..., handled at the bottom of this file.
(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var button = form.querySelector('button[type="submit"]');
  var label = button.textContent;

  var MESSAGES = {
    sent: "Thank you. Your message has been sent, we will get back to you soon.",
    invalid: "Please fill in your name, a valid e-mail and a message.",
    rate_limited: "Too many messages in a short time. Please try again in a few minutes.",
    failed: "Sorry, the message could not be sent. Please e-mail pmagconsultant@gmail.com or call +66 65 528 7891.",
  };

  function show(kind, text) {
    status.textContent = text;
    status.className = "form-status form-status--" + kind;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });

    button.disabled = true;
    button.textContent = "Sending…";
    show("info", "");

    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false }; });
      })
      .then(function (out) {
        if (out.ok) {
          form.reset();
          show("ok", MESSAGES.sent);
        } else {
          show("error", MESSAGES[out.error] || MESSAGES.failed);
        }
      })
      .catch(function () { show("error", MESSAGES.failed); })
      .then(function () {
        button.disabled = false;
        button.textContent = label;
      });
  });

  // result of a no-JavaScript submit
  var q = new URLSearchParams(location.search);
  if (q.get("sent")) show("ok", MESSAGES.sent);
  else if (q.get("error")) show("error", MESSAGES[q.get("error")] || MESSAGES.failed);
})();
