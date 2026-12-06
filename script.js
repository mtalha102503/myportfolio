/* ============================================================
   BILAL IQBAL — PORTFOLIO
   Vanilla-first interactions. Lenis + GSAP are progressive
   enhancement: if the CDNs fail, everything still works.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");

  function closeMenu() {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.classList.remove("open");
    mobileMenu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      menuBtn.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      mobileMenu.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Count-up numbers ---------- */
  function formatNumber(value, decimals, comma) {
    var fixed = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
    if (comma) {
      var parts = fixed.split(".");
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      fixed = parts.join(".");
    }
    return fixed;
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-target") || "0");
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var comma = el.getAttribute("data-comma") === "1";
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = reduceMotion ? 0 : 1600;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var p = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
      // easeOutExpo
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      var current = target * eased;
      el.textContent = prefix + formatNumber(current, decimals, comma) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll(".count");
  if ("IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Lenis smooth scroll (progressive enhancement) ---------- */
  var lenis = null;
  try {
    if (typeof Lenis !== "undefined" && !reduceMotion) {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      var raf = function (time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } catch (e) { /* native scroll stays */ }

  /* Anchor links: use Lenis scroll when available */
  if (lenis) {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (ev) {
        var id = link.getAttribute("href");
        if (id.length > 1) {
          var target = document.querySelector(id);
          if (target) {
            ev.preventDefault();
            closeMenu();
            lenis.scrollTo(target, { offset: -70 });
          }
        }
      });
    });
  }

  /* ---------- GSAP hero intro (progressive enhancement) ---------- */
  try {
    if (typeof gsap !== "undefined" && !reduceMotion) {
      gsap.from(".hero-title .line", {
        yPercent: 110,
        duration: 1,
        stagger: 0.12,
        ease: "power4.out",
        delay: 0.1
      });
      if (typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
        gsap.to(".hero-numbers", {
          scrollTrigger: { trigger: ".hero-numbers", start: "top 90%" },
          opacity: 1, y: 0, duration: 0.8, ease: "power3.out"
        });
      }
    }
  } catch (e) { /* hero is visible by default via .reveal fallback */ }
})();
