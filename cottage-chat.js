(function () {
  var API = "https://naka-chat-api.onrender.com/chat";
  var CLIENT = "plank-road-cottage";
  var history = [];
  var sessionId = null;
  var open = false;

  var style = document.createElement("style");
  style.textContent = [
    ".prc-chat-btn{position:fixed;right:18px;bottom:74px;z-index:40;border:0;background:#1c1612;color:#f3efe7;border-radius:999px;padding:12px 16px;font:500 12px Jost,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}",
    "@media(min-width:800px){.prc-chat-btn{bottom:22px}}",
    ".prc-chat{position:fixed;right:16px;bottom:124px;z-index:41;width:min(380px,calc(100vw - 24px));height:min(520px,70vh);background:#fffaf3;border:1px solid rgba(28,22,18,.16);display:none;flex-direction:column}",
    ".prc-chat.open{display:flex}",
    ".prc-chat header{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid rgba(28,22,18,.12);font:500 14px 'Cormorant Garamond',Georgia,serif}",
    ".prc-chat header button{border:0;background:none;cursor:pointer;font:12px Jost,sans-serif;letter-spacing:.12em;text-transform:uppercase}",
    ".prc-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}",
    ".prc-msg{max-width:85%;font:15px Jost,sans-serif;line-height:1.45}",
    ".prc-msg.user{align-self:flex-end;color:#1c1612}",
    ".prc-msg.bot{align-self:flex-start;color:#3c342e}",
    ".prc-form{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(28,22,18,.12)}",
    ".prc-form input{flex:1;border:0;border-bottom:1px solid rgba(28,22,18,.2);background:transparent;font:16px Jost,sans-serif;padding:8px 0}",
    ".prc-form button{border:0;background:none;border-bottom:1px solid #1c1612;font:500 12px Jost,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}"
  ].join("");
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.className = "prc-chat-btn";
  btn.type = "button";
  btn.textContent = "Ask";
  var panel = document.createElement("section");
  panel.className = "prc-chat";
  panel.innerHTML = '<header><span>Plank Road Cottage</span><button type="button" data-close>Close</button></header><div class="prc-log" id="prc-log"></div><form class="prc-form"><input name="q" autocomplete="off" placeholder="Ask about the house" aria-label="Message"><button type="submit">Send</button></form>';
  document.body.appendChild(panel);
  document.body.appendChild(btn);

  var log = panel.querySelector("#prc-log");
  function add(role, text) {
    var p = document.createElement("p");
    p.className = "prc-msg " + role;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function setOpen(next) {
    open = next;
    panel.classList.toggle("open", open);
    if (open && !log.childElementCount) {
      add("bot", "Ask about the house, the pets, or a stay. I cannot confirm a booking.");
    }
  }
  btn.addEventListener("click", function () { setOpen(!open); });
  panel.querySelector("[data-close]").addEventListener("click", function () { setOpen(false); });
  panel.querySelector("form").addEventListener("submit", function (event) {
    event.preventDefault();
    var input = panel.querySelector("input");
    var text = (input.value || "").trim();
    if (!text) return;
    input.value = "";
    add("user", text);
    history.push({ role: "user", content: text });
    add("bot", "One moment.");
    var pending = log.lastChild;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: history.slice(0, -1).slice(-8),
        session_id: sessionId,
        client_id: CLIENT
      })
    }).then(function (r) { return r.json().then(function (data) { return { ok: r.ok, data: data }; }); })
      .then(function (res) {
        var reply = (res.data && res.data.reply) || "I could not reach the desk. Please try again in a moment.";
        pending.textContent = reply;
        if (res.data && res.data.session_id) sessionId = res.data.session_id;
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        pending.textContent = "The desk is waking up. Please try once more.";
      });
  });
})();
