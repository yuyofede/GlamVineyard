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
