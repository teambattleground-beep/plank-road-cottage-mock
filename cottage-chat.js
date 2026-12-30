(function () {
  var API = "https://naka-chat-api.onrender.com/chat";
  var CHECKOUT_API = "https://naka-chat-api.onrender.com/checkout";
  var CLIENT = "plank-road-cottage";
  var history = [];
  var sessionId = null;
  var isOpen = false;
  var busy = false;

  var style = document.createElement("style");
  style.textContent = [
    ".prc-chat-btn{display:none;position:fixed;right:24px;bottom:24px;z-index:45;align-items:center;gap:10px;border:1px solid #2f4739;background:#2f4739;color:#f5f1e8;border-radius:999px;padding:13px 20px;font:500 12px Jost,-apple-system,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;box-shadow:0 10px 28px rgba(28,22,18,.18);transition:background .15s ease,transform .15s ease}",
    ".prc-chat-btn:hover{background:#1c1612;border-color:#1c1612;transform:translateY(-1px)}",
    ".prc-chat-btn__dot{width:7px;height:7px;border-radius:50%;background:#c8decb}",
    "@media(min-width:840px){.prc-chat-btn{display:inline-flex}}",

    ".prc-chat{position:fixed;inset:0;z-index:60;width:100%;height:100dvh;background:#fbf9f4;display:none;flex-direction:column;font-variant-numeric:lining-nums}",
    ".prc-chat.open{display:flex}",
    "@media(min-width:640px){.prc-chat{inset:auto 24px 82px auto;width:400px;height:min(560px,calc(100vh - 110px));border:1px solid rgba(28,22,18,.18);border-radius:4px;box-shadow:0 18px 48px rgba(28,22,18,.16)}}",

    ".prc-chat__head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px 14px;border-bottom:1px solid rgba(28,22,18,.12);background:#f5f1e8}",
    "@media(min-width:640px){.prc-chat__head{padding:14px 16px}}",
    ".prc-chat__title{display:flex;flex-direction:column;gap:2px}",
    ".prc-chat__title b{font:500 20px 'Cormorant Garamond',Georgia,serif;color:#1c1612;line-height:1.1}",
    ".prc-chat__title span{font:400 11px Jost,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6c635b}",
    ".prc-chat__actions{display:flex;align-items:center;gap:6px}",
    ".prc-chat__call{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 12px;border:1px solid rgba(47,71,57,.4);border-radius:999px;color:#2f4739;text-decoration:none;font:500 11px Jost,sans-serif;letter-spacing:.14em;text-transform:uppercase}",
    ".prc-chat__call:hover{background:#2f4739;color:#f5f1e8}",
    ".prc-chat__close{min-width:44px;min-height:44px;border:0;background:none;color:#1c1612;cursor:pointer;font:500 11px Jost,sans-serif;letter-spacing:.16em;text-transform:uppercase;text-align:right}",

    ".prc-log{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px;display:flex;flex-direction:column;gap:12px}",
    ".prc-msg{margin:0;max-width:86%;padding:10px 13px;border-radius:4px;font:400 15px/1.5 Jost,-apple-system,sans-serif;white-space:pre-wrap;word-wrap:break-word}",
    ".prc-msg.bot{align-self:flex-start;background:#f0eadf;color:#1c1612;border:1px solid rgba(28,22,18,.08)}",
    ".prc-msg.user{align-self:flex-end;background:#1c1612;color:#f5f1e8}",

    ".prc-chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 10px}",
    ".prc-chips[hidden]{display:none !important}",
    ".prc-chip{min-height:36px;padding:6px 12px;border:1px solid rgba(28,22,18,.2);border-radius:999px;background:#f5f1e8;color:#1c1612;font:400 13px Jost,sans-serif;cursor:pointer}",
    ".prc-chip:hover{border-color:#2f4739;color:#2f4739}",

    ".prc-form{display:flex;align-items:flex-end;gap:10px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(28,22,18,.12);background:#f5f1e8}",
    "@media(min-width:640px){.prc-form{padding:12px 14px}}",
    ".prc-form textarea{flex:1;min-height:44px;max-height:112px;resize:none;border:1px solid rgba(28,22,18,.2);border-radius:3px;background:#fbf9f4;color:#1c1612;font:400 16px/1.38 Jost,-apple-system,sans-serif;padding:10px 12px}",
    ".prc-form button{min-height:44px;padding:0 16px;border:1px solid #2f4739;border-radius:3px;background:#2f4739;color:#f5f1e8;font:500 11px Jost,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;flex:0 0 auto}",
    ".prc-form button:disabled{opacity:.55;cursor:default}",
    ".prc-book{align-self:flex-start;width:100%;max-width:92%;padding:12px 13px;border:1px solid rgba(47,71,57,.35);border-radius:4px;background:#f5f1e8;display:grid;gap:8px;font:400 14px/1.4 Jost,-apple-system,sans-serif;color:#1c1612}",
    ".prc-book__title{font:500 13px Jost,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#2f4739}",
    ".prc-book input{width:100%;min-height:40px;padding:8px 10px;border:1px solid rgba(28,22,18,.22);border-radius:3px;background:#fbf9f4;color:#1c1612;font:400 15px Jost,sans-serif}",
    ".prc-book__btn{min-height:42px;padding:0 14px;border:1px solid #2f4739;border-radius:3px;background:#2f4739;color:#f5f1e8;font:500 11px Jost,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}",
    ".prc-book__btn:disabled{opacity:.55;cursor:default}",
    ".prc-book__err{font-size:13px;color:#8a2c24}"
  ].join("");
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.className = "prc-chat-btn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Open Plank Road Cottage chat desk");
  btn.innerHTML = '<span class="prc-chat-btn__dot" aria-hidden="true"></span><span>Ask the Desk</span>';

  var panel = document.createElement("section");
  panel.className = "prc-chat";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Plank Road Cottage desk");
  panel.innerHTML =
    '<header class="prc-chat__head">' +
      '<div class="prc-chat__title"><b>Plank Road Cottage</b><span>House Questions · Cottage Desk</span></div>' +
      '<div class="prc-chat__actions">' +
        '<a class="prc-chat__call" href="tel:+14344488215" aria-label="Call Plank Road Cottage at 434-448-8215">Call</a>' +
        '<button class="prc-chat__close" type="button" data-close aria-label="Close chat">Close</button>' +
      '</div>' +
    '</header>' +
    '<div class="prc-log" id="prc-log" aria-live="polite"></div>' +
    '<div class="prc-chips" id="prc-chips">' +
      '<button class="prc-chip" type="button" data-q="What are the pet rules and fees?">Pet rules</button>' +
      '<button class="prc-chip" type="button" data-q="What is the current nightly rate?">Current rate</button>' +
      '<button class="prc-chip" type="button" data-q="Where do I park and when is check-in?">Check-in &amp; parking</button>' +
      '<button class="prc-chip" type="button" data-q="What is included in the house?">What’s included</button>' +
    '</div>' +
    '<form class="prc-form">' +
      '<textarea name="q" rows="1" autocomplete="off" placeholder="Ask about the house, pets, or rates" aria-label="Message"></textarea>' +
      '<button type="submit">Send</button>' +
    '</form>';

  document.body.appendChild(panel);
  document.body.appendChild(btn);

  var log = panel.querySelector("#prc-log");
  var chips = panel.querySelector("#prc-chips");
  var form = panel.querySelector("form");
  var input = panel.querySelector("textarea");
  var submitBtn = form.querySelector("button");

  function autoSize() {
    input.style.height = "auto";
    input.style.height = Math.min(112, Math.max(44, input.scrollHeight)) + "px";
  }
  input.addEventListener("input", autoSize);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input.value);
    }
  });

  function add(role, text) {
    var p = document.createElement("p");
    p.className = "prc-msg " + role;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function setOpen(next, prefill) {
    isOpen = !!next;
    panel.classList.toggle("open", isOpen);
    document.body.style.overflow = (isOpen && window.innerWidth < 640) ? "hidden" : "";
    if (isOpen && !log.childElementCount) {
      add("bot", "Welcome to Plank Road Cottage. Ask about open dates, current rates, parking, or pets—you can check availability and book directly here or on the calendar below.");
    }
    if (isOpen && prefill) {
      input.value = prefill;
      autoSize();
    }
    if (isOpen) {
      setTimeout(function () { autoSize(); input.focus(); }, 60);
    }
  }

  function appendBookCard(checkin, checkout, guests, hasPet) {
    var card = document.createElement("form");
    card.className = "prc-book";
    card.innerHTML =
      '<div class="prc-book__title">Reserve ' + checkin + ' to ' + checkout + '</div>' +
      '<div>' + guests + (guests === 1 ? ' guest' : ' guests') + (hasPet ? ' · Pet (+$25 + $50 refundable deposit)' : ' · No pets') + '</div>' +
      '<input type="text" name="name" placeholder="Your full name" autocomplete="name" required>' +
      '<input type="email" name="email" placeholder="Your email for receipt" autocomplete="email" required>' +
      '<div class="prc-book__err" hidden></div>' +
      '<button class="prc-book__btn" type="submit">Pay &amp; Reserve via Stripe</button>';
    var errEl = card.querySelector(".prc-book__err");
    var payBtn = card.querySelector(".prc-book__btn");
    card.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var gName = (card.elements.name.value || "").trim();
      var gEmail = (card.elements.email.value || "").trim();
      if (!gName || !gEmail || gEmail.indexOf("@") === -1) {
        errEl.textContent = "Please enter your name and email address.";
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      payBtn.disabled = true;
      payBtn.textContent = "Opening Stripe Checkout…";
      fetch(CHECKOUT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: CLIENT,
          name: gName,
          email: gEmail,
          checkin: checkin,
          checkout: checkout,
          guests: guests,
          has_pet: !!hasPet,
          pet_count: hasPet ? 1 : 0,
          source: "chat"
        })
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            return { ok: r.ok && d && d.ok && d.checkout_url, data: d };
          });
        })
        .then(function (res) {
          if (!res.ok) {
            errEl.textContent = (res.data && res.data.detail) || "Could not start checkout just now. Try the calendar on the page.";
            errEl.hidden = false;
            payBtn.disabled = false;
            payBtn.textContent = "Pay & Reserve via Stripe";
            return;
          }
          window.location.href = res.data.checkout_url;
        })
        .catch(function () {
          errEl.textContent = "Temporary connection issue—please tap Pay & Reserve once more.";
          errEl.hidden = false;
          payBtn.disabled = false;
          payBtn.textContent = "Pay & Reserve via Stripe";
        });
    });
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;
  }

  function renderBotReply(pendingEl, rawReply) {
    var m = rawReply.match(/\[BOOK:(\d{4}-\d{2}-\d{2}):(\d{4}-\d{2}-\d{2}):(\d+):([01])\]/);
    var clean = rawReply.replace(/\s*\[BOOK:[^\]]+\]\s*/g, "").trim();
    pendingEl.textContent = clean || rawReply;
    if (m) {
      appendBookCard(m[1], m[2], Math.max(1, Math.min(6, Number(m[3]) || 2)), m[4] === "1");
    }
  }

  function sendMessage(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true;
    submitBtn.disabled = true;
    chips.hidden = true;
    input.value = "";
    autoSize();
    add("user", text);
    history.push({ role: "user", content: text });
    var pending = add("bot", "Checking the house guide…");
    var slowTimer = setTimeout(function () {
      if (busy) pending.textContent = "Waking up the cottage desk—first reply can take a moment…";
    }, 4500);

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: history.slice(0, -1).slice(-8),
        session_id: sessionId,
        client_id: CLIENT
      })
    })
      .then(function (r) {
        return r.json().then(function (data) { return { ok: r.ok, data: data }; });
      })
      .then(function (res) {
        var reply = (res.data && res.data.reply) || "I could not reach the desk just now. Please try once more.";
        renderBotReply(pending, reply);
        if (res.data && res.data.session_id) sessionId = res.data.session_id;
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        pending.textContent = "The desk is waking up. Please try sending your question again.";
      })
      .finally(function () {
        clearTimeout(slowTimer);
        busy = false;
        submitBtn.disabled = false;
        log.scrollTop = log.scrollHeight;
      });
  }

  btn.addEventListener("click", function () { setOpen(!isOpen); });
  panel.querySelector("[data-close]").addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen) setOpen(false);
  });
  chips.querySelectorAll("[data-q]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      sendMessage(chip.getAttribute("data-q"));
    });
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sendMessage(input.value);
  });

  window.CottageChat = {
    open: function (prefill) { setOpen(true, prefill || ""); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!isOpen); }
  };
})();
