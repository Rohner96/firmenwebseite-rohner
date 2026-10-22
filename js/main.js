/* ROHNER AG – Cinematic (Version 1.1).
   No 3D. All motion and interactive elements respect reduced-motion settings. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("#site-header");
  const menuButton = $("#menu-button");
  const mobileMenu = $("#mobile-menu");
  const sections = $$("main section[id]");

  $("#year").textContent = new Date().getFullYear();

  // Images on the preview intentionally link to free external placeholders.
  // On failure, their containers remain usable and display a clear photo slot.
  const registerImage = (img) => {
    const frame = img.closest(".photo-frame") || img.parentElement;
    img.addEventListener("error", () => {
      if (frame) frame.classList.add("image-unavailable");
    });
    img.addEventListener("load", () => {
      if (frame) frame.classList.remove("image-unavailable");
    });
    if (img.complete && !img.naturalWidth && frame) {
      frame.classList.add("image-unavailable");
    }
  };
  $$("img").forEach(registerImage);

  // Accessible responsive navigation.
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Menü öffnen");
    mobileMenu.hidden = true;
    header.classList.remove("menu-is-open");
    document.body.classList.remove("menu-open");
  };
  menuButton.addEventListener("click", () => {
    const opening = menuButton.getAttribute("aria-expanded") !== "true";
    if (!opening) return closeMenu();
    mobileMenu.hidden = false;
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Menü schliessen");
    header.classList.add("menu-is-open");
    document.body.classList.add("menu-open");
  });
  $$("a", mobileMenu).forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) closeMenu();
  });
  matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  // Cinematic Transport Journey – smooth, reversible, scroll-controlled.
  // IMPORTANT: querySelectorAll is required (querySelector only returns one frame).
  const cinemaSection = document.getElementById("filmreise");
  const cinemaFrames = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-frame"))
    : [];
  const cinemaSteps = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-step"))
    : [];
  const clip = (value, low = 0, high = 1) =>
    Math.max(low, Math.min(high, value));
  const ease = (t) => { const n = clip(t); return n * n * (3 - 2 * n); };

  let cinemaTarget = 0;
  let cinemaDisplayed = 0;
  let cinemaAnimating = false;
  let cinemaLastTime = 0;

  function drawCinema(fraction) {
    if (!cinemaFrames.length) return;
    const total = cinemaFrames.length;
    const raw = clip(fraction) * total;
    const base = Math.min(total - 1, Math.floor(raw));
    const inChapter = clip(raw - base);
    // Spend most of the section on a readable photograph and its title.
    // Dissolve during just the final 33% before the next chapter.
    const blend = base === total - 1
      ? 0
      : ease((inChapter - .67) / .33);
    const active = Math.min(total - 1, base + (blend >= .54 ? 1 : 0));

    cinemaFrames.forEach((frame, index) => {
      let opacity = 0;
      if (index === base) opacity = 1;
      else if (index === base + 1) opacity = blend;

      // Later frames remain above earlier frames in the crossfade.
      frame.style.zIndex = String(index + 1);
      frame.style.opacity = String(opacity);

      const current = index === active;
      frame.classList.toggle("is-current", current);
      frame.setAttribute("aria-hidden", String(!current));
      // A hidden frame must not leave keyboard-focusable links behind.
      frame.inert = !current;
      frame.style.pointerEvents = current ? "auto" : "none";

      const copy = frame.querySelector(".cinema-copy-inner");
      if (copy) {
        // Text changes almost instantaneously after the photo dissolve,
        // avoiding large overlapping headlines.
        const copyAlpha = index === base
          ? 1 - ease(blend / .47)
          : index === base + 1
            ? ease((blend - .53) / .47)
            : 0;
        copy.style.opacity = String(copyAlpha);
        copy.style.transform = reducedMotion.matches
          ? "none"
          : "translate3d(0," + ((1 - copyAlpha) * 15).toFixed(1) + "px,0)";
      }

      const photo = frame.querySelector(".cinema-photo");
      if (photo && !reducedMotion.matches && (index === base || index === base + 1)) {
        // No artificial 3D: a mild camera crop keeps motion elegant.
        const local = index === base ? inChapter : 0;
        photo.style.setProperty("--cinema-scale", (1.035 + local * .048).toFixed(3));
        photo.style.setProperty("--cinema-drift", (-local * 12).toFixed(1) + "px");
      }
    });

    cinemaSteps.forEach((button, index) => {
      button.classList.toggle("is-current", index === active);
      button.classList.toggle("is-complete", index < active);
      if (index === active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      const amount = index < base ? 1 : index === base ? inChapter : 0;
      button.style.setProperty("--cinema-step-fill", String(amount));
    });
  }

  function animateCinema(now) {
    if (!cinemaAnimating) return;
    const delta = cinemaLastTime ? Math.min(80, now - cinemaLastTime) : 16;
    cinemaLastTime = now;
    const rate = 1 - Math.exp(-delta / 140);
    cinemaDisplayed += (cinemaTarget - cinemaDisplayed) * rate;

    if (Math.abs(cinemaTarget - cinemaDisplayed) < .0005) {
      cinemaDisplayed = cinemaTarget;
      cinemaAnimating = false;
    }
    drawCinema(cinemaDisplayed);
    if (cinemaAnimating) requestAnimationFrame(animateCinema);
    else cinemaLastTime = 0;
  }

  function syncCinema() {
    if (!cinemaSection || cinemaFrames.length < 2) return;
    const rect = cinemaSection.getBoundingClientRect();
    const distance = Math.max(1, cinemaSection.offsetHeight - innerHeight);
    cinemaTarget = clip(-rect.top / distance);

    if (reducedMotion.matches) {
      cinemaAnimating = false;
      cinemaDisplayed = cinemaTarget;
      cinemaLastTime = 0;
      drawCinema(cinemaDisplayed);
      return;
    }
    if (!cinemaAnimating) {
      cinemaAnimating = true;
      requestAnimationFrame(animateCinema);
    }
  }

  // Prefetch the four photos before visitors arrive at the sequence.
  // This avoids an empty scene when a large remote image loads slowly.
  if (cinemaSection && "IntersectionObserver" in window) {
    const prefetch = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      cinemaFrames.forEach((frame) => {
        const img = frame.querySelector(".cinema-photo");
        if (img) {
          img.loading = "eager";
          if (img.decode) img.decode().catch(() => {});
        }
      });
      observer.disconnect();
    }, { rootMargin: "900px 0px" });
    prefetch.observe(cinemaSection);
  }

  cinemaSteps.forEach((button, index) => {
    button.addEventListener("click", () => {
      const start = scrollY + cinemaSection.getBoundingClientRect().top;
      const distance = Math.max(1, cinemaSection.offsetHeight - innerHeight);
      const scrollFraction = (index + .13) / cinemaFrames.length;
      window.scrollTo({
        top: start + scrollFraction * distance,
        behavior: reducedMotion.matches ? "instant" : "smooth"
      });
    });
  });

  const skipFilm = cinemaSection?.querySelector(".cinema-skip");
  if (skipFilm) {
    skipFilm.addEventListener("click", (event) => {
      event.preventDefault();
      const nextSection = document.getElementById("intro");
      if (!nextSection) return;
      // Skipping must jump immediately, without sweeping through 4 chapters.
      window.scrollTo({ top: window.scrollY + nextSection.getBoundingClientRect().top - 76,
        behavior: "instant" });
    });
  }

  // Active chapter navigation and subtle scroll behavior.
  const navAnchors = $$('.desktop-nav a[href^="#"]');
  let ticking = false;
  const updateScroll = () => {
    ticking = false;
    header.classList.toggle("is-scrolled", scrollY > 30);

    let active = sections[0]?.id;
    const threshold = innerHeight * 0.38;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= threshold) active = section.id;
    }
    navAnchors.forEach((link) => {
      if (link.hash === "#" + active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    syncCinema();
  };
  const requestScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScroll);
    }
  };
  addEventListener("scroll", requestScroll, { passive: true });
  addEventListener("resize", requestScroll);
  updateScroll();

  // Entrance animations; hidden content never depends on JavaScript succeeding.
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    document.documentElement.classList.add("has-js");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: .10, rootMargin: "0px 0px -30px 0px" });
    $$(".reveal").forEach((item) => revealObserver.observe(item));
    // Initial hero is above the fold and should not feel blank on load.
    setTimeout(() => $$("#start .reveal").forEach((item) =>
      item.classList.add("is-visible")), 120);
  }

  // Interactive services. The data is intentionally centralised for easy updates.
  const serviceImages = [
    "https://images.unsplash.com/photo-1609867271967-a82f85c48531?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1751054631354-a42bd7609d75?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1670509295484-df0c2512fec4?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1751221703362-4cc62ecb2f8f?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1763349148643-9b21e1cefe50?auto=format&fit=crop&w=1400&q=80"
  ];
  const services = [
    { title: "Krantransporte", eyebrow: "HEBEN & POSITIONIEREN", description: "Wo Präzision gefragt ist: Lasten bewegen und sicher am richtigen Ort positionieren.", alt: "Kran auf einer Baustelle – vorläufiges Fotomotiv" },
    { title: "Kippertransporte", eyebrow: "SCHÜTTGUT & BAUSTELLEN", description: "Flexibler Transport von Kies, Sand, Aushub und weiteren Schüttgütern.", alt: "Kipper auf einer Baustelle – vorläufiges Fotomotiv" },
    { title: "Silotransporte", eyebrow: "SICHER & ZUVERLÄSSIG", description: "Transportlösungen für Silogüter – das passende Rohner-Einsatzfoto ergänzen wir später.", alt: "Transportfahrzeug – Platzhalter, noch kein Silofahrzeugfoto" },
    { title: "Betontransporte", eyebrow: "GUT ABGESTIMMT", description: "Mit unseren Fahrmischern unterstützen wir Bauprojekte zuverlässig und termingerecht.", alt: "Fahrmischer auf Baustelle – vorläufiges Fotomotiv" },
    { title: "Spezialtransporte", eyebrow: "BESONDERE AUFGABEN", description: "Für Baumaschinen, sperrige Güter und Transporte, die besondere Lösungen verlangen.", alt: "Baustellenfahrzeug – vorläufiges Fotomotiv" }
  ];
  const tabs = $$(".service-tab");
  const servicePhoto = $("#service-photo");
  const serviceFrame = $(".service-photo");
  let serviceRequest = 0;

  function activateService(index, focus = false) {
    const item = services[index];
    if (!item || !servicePhoto) return;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (focus) tabs[index].focus();
    $("#service-title").textContent = item.title;
    $("#service-eyebrow").textContent = item.eyebrow;
    $("#service-description").textContent = item.description;
    $("#service-counter").textContent = String(index + 1).padStart(2, "0") + " / 05";
    $("#service-detail").setAttribute("aria-label", item.title);

    const request = ++serviceRequest;
    serviceFrame.classList.add("is-changing");
    const image = new Image();
    image.onload = () => {
      if (request !== serviceRequest) return;
      servicePhoto.src = serviceImages[index];
      servicePhoto.alt = item.alt;
      serviceFrame.classList.remove("image-unavailable", "is-changing");
    };
    image.onerror = () => {
      if (request !== serviceRequest) return;
      servicePhoto.src = serviceImages[index];
      servicePhoto.alt = item.alt;
      serviceFrame.classList.remove("is-changing");
      serviceFrame.classList.add("image-unavailable");
    };
    image.src = serviceImages[index];
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activateService(i));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = i;
      if (event.key === "ArrowUp") next = (i + tabs.length - 1) % tabs.length;
      else if (event.key === "ArrowDown") next = (i + 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      activateService(next, true);
    });
  });

  // Gallery filters and fullscreen preview, available without photo swaps.
  const filters = $$(".filter-button");
  const cards = $$(".gallery-card");
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filters.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      cards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });

  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightbox-image");
  const lightboxTitle = $("#lightbox-title");
  const lightboxClose = $(".lightbox-close");
  let openedBy = null;

  const closeLightbox = () => {
    if (lightbox.open) lightbox.close();
  };
  const showLightbox = (card) => {
    const image = $("img", card);
    if (!image) return;
    openedBy = card;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = card.dataset.title;
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
      document.body.classList.add("lightbox-open");
      lightboxClose.focus();
    } else {
      window.open(image.src, "_blank", "noopener");
    }
  };

  cards.forEach((card) => card.addEventListener("click", () => showLightbox(card)));
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    lightboxImage.removeAttribute("src");
    if (openedBy && document.contains(openedBy)) openedBy.focus();
    openedBy = null;
  });
  // ---------------------------------------------------------------
  // Kontaktformular: Formspree + Cloudflare Turnstile
  // Formspree validates the CAPTCHA token SERVER-SIDE once configured.
  // IMPORTANT: Never put the private Turnstile secret into this source.
  // ---------------------------------------------------------------
  const form = $("#contact-form");
  if (form) {
    const formId = (form.dataset.formspreeId || "").trim();
    const sitekey = (form.dataset.turnstileSitekey || "").trim();
    const submitButton = $("#contact-submit");
    const feedback = $("#contact-feedback");
    const captchaPreview = $("#captcha-preview");
    const captchaMount = $("#captcha-widget");
    const formReady = /^[a-zA-Z0-9]{6,40}$/.test(formId) &&
      /^[a-zA-Z0-9_-]{8,140}$/.test(sitekey);

    let widgetId = null;
    let sending = false;

    const showFeedback = (message, type = "info") => {
      feedback.className = "form-feedback is-" + type;
      feedback.textContent = message;
    };

    const resetCaptcha = () => {
      submitButton.disabled = true;
      if (widgetId !== null && window.turnstile) {
        window.turnstile.reset(widgetId);
      }
    };

    // Capture submission even with incorrect settings: never POST to "#".
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!formReady) {
        showFeedback("Der Formularversand ist noch nicht eingerichtet. Bitte kontaktieren Sie uns vorerst per E-Mail.", "error");
        return;
      }
      if (sending || !form.reportValidity()) return;

      const token = widgetId !== null && window.turnstile
        ? window.turnstile.getResponse(widgetId)
        : "";
      if (!token) {
        submitButton.disabled = true;
        showFeedback("Bitte zuerst die Sicherheitsprüfung abschliessen.", "error");
        return;
      }
      const formData = new FormData(form);
      formData.set("cf-turnstile-response", token);

      sending = true;
      submitButton.disabled = true;
      showFeedback("Ihre Anfrage wird sicher übermittelt …");
      try {
        const response = await fetch("https://formspree.io/f/" + formId, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" }
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          const detail = Array.isArray(result.errors)
            ? result.errors.map((item) => item.message).filter(Boolean).join(" ")
            : "";
          throw new Error(detail || "Der Versand ist fehlgeschlagen.");
        }
        form.reset();
        showFeedback("Vielen Dank! Ihre Anfrage wurde erfolgreich übermittelt.", "success");
      } catch (error) {
        console.error("Kontaktformular:", error);
        showFeedback("Leider konnte Ihre Anfrage nicht gesendet werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns per E-Mail.", "error");
      } finally {
        sending = false;
        // Turnstile tokens expire and are single-use. Always request a new one.
        resetCaptcha();
      }
    });

    if (!formReady) {
      showFeedback(
        "Vorschau: Das Kontaktformular und der CAPTCHA-Platz sind vorbereitet. Für den E-Mail-Versand müssen Formspree und Cloudflare Turnstile noch verbunden werden."
      );
    } else {
      showFeedback("Die Sicherheitsprüfung wird geladen …");
      // Load Turnstile ONLY when the public key and the form ID are set.
      // The private secret is configured in Formspree, never in the browser.
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        if (!window.turnstile) {
          showFeedback("Die Sicherheitsprüfung ist derzeit nicht verfügbar. Bitte laden Sie die Seite erneut.", "error");
          return;
        }
        try {
          widgetId = window.turnstile.render(captchaMount, {
            sitekey,
            theme: "light",
            language: "de",
            callback: (token) => {
              submitButton.disabled = !token;
              showFeedback("Sicherheitsprüfung abgeschlossen. Sie können Ihre Anfrage jetzt senden.");
            },
            "expired-callback": () => {
              submitButton.disabled = true;
              showFeedback("Die Sicherheitsprüfung ist abgelaufen. Bitte wiederholen Sie diese.", "error");
            },
            "error-callback": () => {
              submitButton.disabled = true;
              showFeedback("Die Sicherheitsprüfung konnte nicht abgeschlossen werden. Bitte erneut versuchen.", "error");
            }
          });
          captchaPreview.hidden = true;
          showFeedback("Bitte die Sicherheitsprüfung abschliessen, um Ihre Anfrage zu senden.");
        } catch (error) {
          console.error("Turnstile:", error);
          showFeedback("Der Spamschutz konnte nicht gestartet werden. Bitte die Einstellungen prüfen.", "error");
        }
      };
      script.onerror = () => {
        showFeedback("Der CAPTCHA-Dienst konnte nicht geladen werden. Bitte prüfen Sie die Internetverbindung.", "error");
      };
      document.head.appendChild(script);
    }
  }

})();