/* eslint-disable */
/*
 * Syntera preview relay: connects this app to the Syntera editor when it runs in the editor's preview. It does nothing
 * anywhere else. Safe to delete, together with the line that loads it (marked "syntera-preview-relay").
 */
(function () {
  var TARGET = "http://localhost:3000";
  if (window.parent === window) return;
  var seen = {};
  function send(message, stack) {
    var text = String(message || "Error");
    if (seen[text]) return;
    seen[text] = true;
    try {
      window.parent.postMessage(
        {
          type: "syntera:runtime-error",
          message: text.slice(0, 2000),
          stack: String(stack || "").slice(0, 4000),
          url: String(window.location.pathname || "/")
        },
        TARGET
      );
    } catch (e) {}
  }
  window.addEventListener("error", function (event) {
    send(event.message, event.error && event.error.stack);
  });
  window.addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    send((reason && reason.message) || reason, reason && reason.stack);
  });

  // The editor's "Edit" button: which element is here, and where is its source?
  function elementAt(x, y) {
    var element = document.elementFromPoint(x, y);
    return element && ((element.closest && element.closest("svg")) || element);
  }
  function rectOf(element) {
    var r = element.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }
  // The largest element around the middle of the area that still fits in it.
  function elementIn(area) {
    var element = elementAt(area.x + area.width / 2, area.y + area.height / 2);
    var parent = element && element.parentElement;
    while (parent && parent !== document.body) {
      var r = parent.getBoundingClientRect();
      if (r.left < area.x - 4 || r.top < area.y - 4 || r.right > area.x + area.width + 4 || r.bottom > area.y + area.height + 4) break;
      element = parent;
      parent = element.parentElement;
    }
    return element;
  }
  // Scrolls what the mouse wheel would: the innermost box at the point that can still move that way, else the page.
  function scrollAt(x, y, dx, dy) {
    var page = document.scrollingElement || document.documentElement;
    var body = document.body ? window.getComputedStyle(document.body).overflowY : ""; // hidden while a dialog is open
    for (var box = document.elementFromPoint(x, y) || page; box; box = box === page ? null : box.parentElement || page) {
      var style = window.getComputedStyle(box);
      var allowed = box === page ? !/hidden|clip/.test(style.overflowY + body) : /auto|scroll|overlay/.test(style.overflowY + style.overflowX);
      if (!allowed) continue;
      var left = box.scrollLeft, top = box.scrollTop;
      box.scrollBy({ left: dx, top: dy, behavior: "instant" });
      if (box.scrollLeft !== left || box.scrollTop !== top) return true;
    }
    return false;
  }
  function textOf(element) {
    var text = element.innerText || element.getAttribute("aria-label") || element.getAttribute("alt") || element.getAttribute("placeholder");
    return String(text || "").trim().slice(0, 200);
  }
  // For a page React Grab cannot read: the element's own tag and text.
  function plainSource(element) {
    return element.cloneNode(false).outerHTML.slice(0, 500) + " " + textOf(element);
  }
  function reactGrab(code) {
    if (!window.__REACT_GRAB_MODULE__) {
      window.__REACT_GRAB_DISABLED__ = true; // only its functions: no toolbar, shortcuts or requests of its own
      var script = document.createElement("script");
      script.textContent = String(code);
      document.head.appendChild(script);
      script.remove();
    }
    return window.__REACT_GRAB_MODULE__;
  }
  window.addEventListener("message", function (event) {
    var ask = event.data;
    if (event.source !== window.parent || event.origin !== TARGET || !ask || ask.type !== "syntera:preview-picker") return;
    function reply(answer) {
      answer.type = ask.type;
      answer.id = ask.id;
      window.parent.postMessage(answer, TARGET);
    }
    if (ask.action === "hello") return reply({ version: 4 });
    if (ask.action === "scroll") return reply({ moved: scrollAt(ask.x, ask.y, Number(ask.dx) || 0, Number(ask.dy) || 0) });
    if (ask.action === "element-at") {
      var hit = elementAt(ask.x, ask.y);
      return reply({ rect: hit ? rectOf(hit) : null });
    }
    if (ask.action === "source") {
      var element = ask.width ? elementIn(ask) : elementAt(ask.x, ask.y);
      if (!element) return reply({ source: null });
      var describe = function (source) {
        reply({
          source: source || plainSource(element),
          tag: element.tagName.toLowerCase(),
          text: textOf(element),
          page: String(window.location.pathname || "/")
        });
      };
      Promise.resolve()
        .then(function () { return reactGrab(ask.script).formatElementInfo(element); })
        .then(describe, function () { describe(null); });
    }
  });
})();
