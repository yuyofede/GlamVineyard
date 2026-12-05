/* Glam Vineyard — site behaviour
   No dependencies. Everything is progressive enhancement. */
(function () {
  "use strict";

  var doc = document;
  var header = doc.getElementById("site-header");
  var nav = doc.getElementById("site-nav");
  var toggle = doc.querySelector(".nav-toggle");
  var isEnglish = (doc.documentElement.lang || "").indexOf("en") === 0;

  /* ---------------------------------------------------------------- header */
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------------------------------------ mobile nav */
  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    doc.body.classList.toggle("is-locked", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute(
      "aria-label",
      open ? (isEnglish ? "Close menu" : "Lukk meny") : (isEnglish ? "Open menu" : "Åpne meny")
    );
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
  }

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024) setMenu(false);
  });

  /* --------------------------------------------------------------- reveal */
  var revealItems = doc.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ----------------------------------------------------------------- year */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* -------------------------------------------------------- logo loader */
  var LOGO_STAGE = doc.querySelector("[data-logo-loader]");

  if (LOGO_STAGE) {
    var stageEl = LOGO_STAGE;
    var stageSvg = LOGO_STAGE.querySelector(".logo-stage-svg");
    var outlineG = stageSvg ? stageSvg.querySelector(".ll-outline") : null;
    var fillG = stageSvg ? stageSvg.querySelector(".ll-fill") : null;
    var controls = LOGO_STAGE.querySelector(".logo-stage-controls");
    var toggleBtn = LOGO_STAGE.querySelector("[data-ll-toggle]");
    var replayBtn = LOGO_STAGE.querySelector("[data-ll-replay]");
    var llSrc = LOGO_STAGE.getAttribute("data-ll-src");

    var LOGO_CYCLE = 5600;
    var LOGO_DRAW = 2650;
    var LOGO_CROSSFADE = 700;
    var LOGO_FADEOUT = 600;
    var LOGO_FILL_AT = 3100;
    var LOGO_FADE_START = 5000;

    var ease = function (v) { v = Math.min(1, Math.max(0, v)); return 0.5 - 0.5 * Math.cos(Math.PI * v); };
    var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };

    var state = {
      playing: true,
      clock: 0,
      lastTs: 0,
      raf: null,
      paths: [],
      fallback: false,
      reduced: false,
      hidden: false,
      visible: true,
      booted: false,
      dismissed: false,
    };

    function renderLogo() {
      var t = state.clock;
      var fillOpacity = 0;
      var outlineOpacity = 1;
      var groupOpacity = 1;

      if (t < LOGO_FILL_AT) {
        state.paths.forEach(function (p) {
          var e = ease(clamp01((t - p.delay) / LOGO_DRAW));
          p.el.style.strokeDasharray = p.len + " " + p.len;
          p.el.style.strokeDashoffset = p.len * (1 - e);
        });
        fillOpacity = 0;
        outlineOpacity = 1;
      } else if (!state.fallback) {
        var k = ease(clamp01((t - LOGO_FILL_AT) / LOGO_CROSSFADE));
        outlineOpacity = 1 - k;
        fillOpacity = k;
        if (t >= LOGO_FADE_START) groupOpacity = 1 - ease(clamp01((t - LOGO_FADE_START) / LOGO_FADEOUT));
      } else {
        fillOpacity = 0;
        outlineOpacity = 1;
      }

      if (fillG) fillG.style.opacity = fillOpacity;
      if (outlineG) outlineG.style.opacity = outlineOpacity;
      if (stageEl) stageEl.style.opacity = groupOpacity;
    }

    function logoTick() {
      var ts = performance.now();
      var dt = Math.min(ts - state.lastTs, 100);
      state.lastTs = ts;
      state.clock += dt;
      if (state.clock >= LOGO_CYCLE) state.clock = 0;
      renderLogo();
      state.raf = null;
      if (!state.dismissed && !state.fallback && state.clock >= LOGO_FADE_START) {
        var fadeNow = 1 - ease(clamp01((state.clock - LOGO_FADE_START) / LOGO_FADEOUT));
        if (fadeNow <= 0.005) {
          state.dismissed = true;
          state.playing = false;
          if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; }
          if (stageEl) stageEl.style.opacity = 0;
          if (document.body) document.body.style.overflow = "";
          window.setTimeout(function () {
            if (stageEl && stageEl.parentNode) stageEl.parentNode.removeChild(stageEl);
          }, 650);
        }
      }
      if (state.playing && state.visible && !state.hidden && !state.reduced && !state.dismissed) {
        state.raf = requestAnimationFrame(logoTick);
      }
    }

    function logoPlay() {
      if (state.raf) return;
      state.lastTs = performance.now();
      state.raf = requestAnimationFrame(logoTick);
      state.playing = true;
    }

    function logoPause() {
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; }
      state.playing = false;
    }

    function logoBoot() {
      if (state.booted) return;
      state.booted = true;
      state.clock = 0;
      state.fallback = false;
      if (controls) controls.hidden = false;
      if (stageEl) stageEl.classList.add("is-animating");
      if (fillG) fillG.style.opacity = 0;
      if (outlineG) outlineG.style.opacity = 1;
      if (stageEl) stageEl.style.opacity = 1;
      logoUpdateControls();
      if (document.body) document.body.style.overflow = "hidden";
      logoPlay();
    }

    function logoBootFallback() {
      state.booted = true;
      state.fallback = true;
      state.clock = LOGO_FILL_AT;
      state.playing = true;
      if (controls) controls.hidden = false;
      if (fillG) fillG.style.opacity = 0;
      if (outlineG) outlineG.style.opacity = 1;
      if (stageEl) stageEl.style.opacity = 1;
      if (document.body) document.body.style.overflow = "hidden";
      logoPlay();
    }

    function logoSetupReduced() {
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      state.reduced = mq.matches;
      var onMqChange = function (e) {
        state.reduced = e.matches;
        if (e.matches) {
          logoPause();
          if (fillG) fillG.style.opacity = 1;
          if (outlineG) outlineG.style.opacity = 1;
          if (stageEl) stageEl.style.opacity = 1;
          if (controls) controls.setAttribute("hidden", "");
          if (toggleBtn) toggleBtn.disabled = true;
          if (replayBtn) replayBtn.disabled = true;
        } else {
          if (controls) controls.removeAttribute("hidden");
          if (toggleBtn) toggleBtn.disabled = false;
          if (replayBtn) replayBtn.disabled = false;
          if (state.mounted && state.visible && !state.hidden) logoPlay();
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onMqChange);
      else if (mq.addListener) mq.addListener(onMqChange);
      return state.reduced;
    }

    function logoUpdateControls() {
      var playingNow = state.playing;
      var action = playingNow ? (isEnglish ? "Pause" : "Pause") : (isEnglish ? "Play" : "Spill av");
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-label", action);
        toggleBtn.innerHTML = playingNow
          ? '<svg class="ll-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'
          : '<svg class="ll-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 3.5l11 8.5-11 8.5z"/></svg>';
        toggleBtn.disabled = state.reduced;
      }
      if (replayBtn) {
        replayBtn.setAttribute("aria-label", isEnglish ? "Replay" : "Spill av på nytt");
        replayBtn.disabled = state.reduced;
      }
    }

    if (controls) {
      controls.addEventListener("click", function (event) {
        var el = event.target && event.target.closest ? event.target.closest("[data-ll-toggle], [data-ll-replay]") : null;
        if (!el) return;
        if (state.reduced) return;
        if (el.getAttribute("data-ll-toggle")) {
          if (state.playing) logoPause();
          else logoPlay();
        } else {
          state.clock = 0;
          logoPlay();
        }
        logoUpdateControls();
      });
    }

    var imageState = "pending";
    function imageReady() {
      imageState = "ready";
      maybeStart();
    }
    function imageFallback() {
      state.fallback = true;
      if (!state.booted) logoBootFallback();
      else {
        state.clock = LOGO_FILL_AT;
        if (fillG) fillG.style.opacity = 0;
        if (outlineG) outlineG.style.opacity = 1;
        if (stageEl) stageEl.style.opacity = 1;
      }
    }
    var pathsInjected = false;
    function maybeStart() {
      if (state.fallback) return;
      if (!pathsInjected) return;
      logoBoot();
    }

    var imageEl = fillG ? fillG.querySelector("image") : null;
    if (imageEl) {
      imageEl.addEventListener("load", imageReady);
      imageEl.addEventListener("error", imageFallback);
      if (imageEl.complete && imageEl.naturalWidth > 0) imageReady();
    }

    fetch(llSrc)
      .then(function (res) { return res.text(); })
      .then(function (text) {
        var parsed = new DOMParser().parseFromString(text, "image/svg+xml");
        var g = parsed.querySelector("g");
        if (g && outlineG) outlineG.appendChild(parsed.importNode(g, true));
        pathsInjected = true;
        var pathEls = outlineG.querySelectorAll("path");
        state.paths = [];
        Array.prototype.forEach.call(pathEls, function (el) {
          var len = el.getTotalLength ? el.getTotalLength() : 0;
          state.paths.push({ el: el, len: len, delay: parseFloat(el.getAttribute("data-ll-delay")) || 0 });
        });
        maybeStart();
      })
      .catch(function () { maybeStart(); });

    var logoObserver = null;
    if ("IntersectionObserver" in window) {
      logoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            state.visible = entry.isIntersecting;
            if (!state.visible) logoPause();
            else if (state.mounted && !state.reduced) logoPlay();
          });
        },
        { threshold: 0 }
      );
      logoObserver.observe(LOGO_STAGE);
    }

    document.addEventListener("visibilitychange", function () {
      state.hidden = document.hidden;
      if (document.hidden) logoPause();
      else if (state.mounted && state.visible) logoPlay();
    });

    state.mounted = true;
    var reducedNow = logoSetupReduced();
    if (reducedNow) {
      if (toggleBtn) toggleBtn.disabled = true;
      if (replayBtn) replayBtn.disabled = true;
    } else {
      if (toggleBtn) toggleBtn.disabled = false;
      if (replayBtn) replayBtn.disabled = false;
    }
    if (!reducedNow) logoPlay();
  }

  /* ----------------------------------------------------------- booking form */
  var form = doc.getElementById("booking-form");

  if (form) {
    var status = form.querySelector(".form-status");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Honeypot: real visitors never fill this in.
      var trap = form.querySelector('[name="company"]');
      if (trap && trap.value) return;

      var address = form.getAttribute("data-mailto") || "post@glamvineyard.no";
      var labels = {};
      form.querySelectorAll("label[for]").forEach(function (label) {
        labels[label.getAttribute("for")] = label.textContent.replace(/\s*\*$/, "").trim();
      });

      var lines = [];
      form.querySelectorAll("input, select, textarea").forEach(function (field) {
        if (!field.name || field.name === "company") return;
        var value = (field.value || "").trim();
        if (!value) return;
        var label = labels[field.id] || field.name;
        lines.push(label + ": " + value);
      });

      var name = (form.querySelector('[name="name"]').value || "").trim();
      var subject = isEnglish
        ? "Visit enquiry from " + name
        : "Forespørsel om besøk fra " + name;

      var body = lines.join("\r\n") + "\r\n\r\n" + (isEnglish ? "Sent from glamvineyard.no" : "Sendt fra glamvineyard.no");
      var href = "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      if (status) {
        status.textContent = isEnglish
          ? "Opening your email app… If nothing happens, write to " + address + "."
          : "E-postprogrammet ditt åpnes… Skjer det ingenting, skriv til " + address + ".";
      }

      window.location.href = href;
    });
  }
})();
