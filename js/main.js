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

  // CINEMATIC HORIZONTAL JOURNEY – V1.3
  // Four contiguous full-screen photographs move right-to-left while the
  // visitor scrolls down. The scroll position controls the x-transform of
  // ONE rail; there is no slideshow fade, snapping or wheel interception.
  const cinemaSection = document.getElementById("filmreise");
  const cinemaStage = cinemaSection?.querySelector(".cinema-stage");
  const cinemaRail = cinemaSection?.querySelector(".cinema-frames");
  const cinemaFrames = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-frame"))
    : [];
  const cinemaSteps = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-step"))
    : [];
  const clip = (value, low = 0, high = 1) =>
    Math.max(low, Math.min(high, value));

  let cinemaTarget = 0;
  let cinemaDisplayed = 0;
  let cinemaAnimating = false;
  let cinemaLastTime = 0;

  const renderCinema = (progress) => {
    if (!cinemaRail || cinemaFrames.length < 2 || reducedMotion.matches) return;

    const lastIndex = cinemaFrames.length - 1;
    const travel = clip(progress) * lastIndex;
    // The parent rail is N viewports wide; moving by (N-1)/N of its
    // width exactly aligns the final frame with the browser viewport.
    const railX = -(clip(progress) * lastIndex / cinemaFrames.length * 100);
    cinemaRail.style.transform = "translate3d(" + railX.toFixed(5) + "%,0,0)";
    const active = Math.min(lastIndex, Math.round(travel));

    cinemaFrames.forEach((frame, index) => {
      const current = index === active;
      frame.classList.toggle("is-current", current);
      frame.setAttribute("aria-hidden", String(!current));
      frame.inert = !current;

      // Very small independent photo drift adds depth without fake 3D.
      const image = frame.querySelector(".cinema-photo");
      if (image && Math.abs(travel - index) < 1.5) {
        const shift = clip((index - travel) * 16, -22, 22);
        image.style.setProperty("--cinema-image-x", shift.toFixed(1) + "px");
      }
    });

    cinemaSteps.forEach((button, index) => {
      button.classList.toggle("is-current", index === active);
      button.classList.toggle("is-complete", index < active);
      if (index === active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");

      const fill = index === lastIndex
        ? clip(travel - (lastIndex - 1))
        : clip(travel - index);
      button.style.setProperty("--cinema-step-fill", fill.toFixed(4));
    });
  };

  const drawCinemaFrame = (now) => {
    if (!cinemaAnimating || reducedMotion.matches) {
      cinemaAnimating = false;
      cinemaLastTime = 0;
      return;
    }
    const elapsed = cinemaLastTime ? Math.min(now - cinemaLastTime, 64) : 16;
    cinemaLastTime = now;
    // Gentle damping reduces mouse-wheel judder; still follows
    // reverse scrolling, trackpads and scrollbar dragging.
    const factor = 1 - Math.exp(-elapsed / 85);
    cinemaDisplayed += (cinemaTarget - cinemaDisplayed) * factor;

    if (Math.abs(cinemaTarget - cinemaDisplayed) <= 0.0003) {
      cinemaDisplayed = cinemaTarget;
      cinemaAnimating = false;
    }
    renderCinema(cinemaDisplayed);
    if (cinemaAnimating) requestAnimationFrame(drawCinemaFrame);
    else cinemaLastTime = 0;
  };

  const syncCinema = () => {
    if (!cinemaSection || !cinemaStage || cinemaFrames.length < 2) return;
    if (reducedMotion.matches) return;

    const rect = cinemaSection.getBoundingClientRect();
    // Compare the section height with the actual sticky stage height,
    // which is more reliable than innerHeight on mobile browser chrome.
    const travelDistance = Math.max(1, cinemaSection.offsetHeight - cinemaStage.offsetHeight);
    cinemaTarget = clip(-rect.top / travelDistance);

    if (!cinemaAnimating) {
      cinemaAnimating = true;
      requestAnimationFrame(drawCinemaFrame);
    }
  };

  const configureCinemaAccessibility = () => {
    if (!cinemaSection) return;
    if (reducedMotion.matches) {
      cinemaSection.classList.remove("cinema-horizontal");
      cinemaRail?.style.removeProperty("transform");
      cinemaAnimating = false;
      cinemaLastTime = 0;
      cinemaFrames.forEach((frame) => {
        frame.inert = false;
        frame.setAttribute("aria-hidden", "false");
      });
    } else {
      cinemaSection.classList.add("cinema-horizontal");
      cinemaDisplayed = cinemaTarget;
      renderCinema(cinemaDisplayed);
      syncCinema();
    }
  };
  configureCinemaAccessibility();
  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", configureCinemaAccessibility);
  }

  // Load all four photographs before the visitor reaches the film strip.
  if (cinemaSection && "IntersectionObserver" in window) {
    const prefetch = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      cinemaFrames.forEach((frame) => {
        const image = frame.querySelector(".cinema-photo");
        if (!image) return;
        image.loading = "eager";
        if (image.decode) image.decode().catch(() => {});
      });
      observer.disconnect();
    }, { rootMargin: "1200px 0px" });
    prefetch.observe(cinemaSection);
  }

  // The markers jump to exact positions on the horizontal journey.
  // If motion is reduced, the chapters become ordinary vertical sections.
  cinemaSteps.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (!cinemaSection || !cinemaStage || cinemaFrames.length < 2) return;
      if (reducedMotion.matches) {
        cinemaFrames[index]?.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
      const sectionTop = scrollY + cinemaSection.getBoundingClientRect().top;
      const distance = Math.max(1, cinemaSection.offsetHeight - cinemaStage.offsetHeight);
      const fraction = index / (cinemaFrames.length - 1);
      window.scrollTo({ top: sectionTop + fraction * distance,
        behavior: "smooth" });
    });
  });

  const skipFilm = cinemaSection?.querySelector(".cinema-skip");
  if (skipFilm) {
    skipFilm.addEventListener("click", (event) => {
      event.preventDefault();
      const nextSection = document.getElementById("intro");
      if (!nextSection) return;
      window.scrollTo({
        top: scrollY + nextSection.getBoundingClientRect().top - 76,
        behavior: "instant"
      });
    });
  }


  // Anchor links jump directly to the target section. Instead of a long
  // scroll ride, the page fades out briefly, jumps and fades back in.
  const jumpTo = (target, hash) => {
    const go = () => {
      const top = scrollY + target.getBoundingClientRect().top - 76;
      window.scrollTo({ top: Math.max(0, hash === "#start" ? 0 : top), behavior: "instant" });
      history.pushState(null, "", hash);
      target.setAttribute("tabindex", target.getAttribute("tabindex") || "-1");
      target.focus({ preventScroll: true });
    };
    if (reducedMotion.matches) { go(); return; }
    document.body.classList.add("is-jumping");
    setTimeout(() => {
      go();
      requestAnimationFrame(() => document.body.classList.remove("is-jumping"));
    }, 170);
  };
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    jumpTo(target, link.hash);
  });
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
    "images/leistungen/kranarbeiten-1600.webp",
    "images/leistungen/kippertransporte-1024.webp",
    "images/leistungen/silotransporte-1600.webp",
    "images/leistungen/betontransporte-1600.webp",
    "images/leistungen/spezialtransporte-1600.webp"
  ];
  const services = [
    { title: "Kranarbeiten", eyebrow: "HEBEN & POSITIONIEREN", description: "Wo Präzision gefragt ist: Lasten bewegen und sicher am richtigen Ort positionieren.", alt: "Rohner-Volvo FH 540 hebt mit dem Fassi-Ladekran eine Pflanze auf die Dachterrasse eines Mehrfamilienhauses", original: true },
    { title: "Kippertransporte", eyebrow: "SCHÜTTGUT & BAUSTELLEN", description: "Flexibler Transport von Kies, Sand, Aushub und weiteren Schüttgütern.", alt: "Grüner Rohner-Scania-4-Achs-Kipper wird auf einer Baustelle von einem Bagger mit Aushub beladen", original: true },
    { title: "Silotransporte", eyebrow: "SICHER & ZUVERLÄSSIG", description: "Transportlösungen für Silogüter – sicher, sauber und termingerecht.", alt: "Grünes Rohner-Silofahrzeug mit angehobenem Kippsilo auf einem Kiesplatz", original: true },
    { title: "Betontransporte", eyebrow: "GUT ABGESTIMMT", description: "Mit unseren Fahrmischern unterstützen wir Bauprojekte zuverlässig und termingerecht.", alt: "Grüner Rohner-Fahrmischer mit gelber Trommel vor einem Betonwerk", original: true, focus: "47% center" },
    { title: "Spezialtransporte", eyebrow: "BESONDERE AUFGABEN", description: "Für Baumaschinen, sperrige Güter und Transporte, die besondere Lösungen verlangen.", alt: "Grüne Rohner-Scania-Sattelzugmaschine mit Tieflader, beladen mit einem gelben Turmdrehkran-Ausleger", original: true }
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
      serviceFrame.classList.toggle("is-original", Boolean(item.original));
      servicePhoto.style.objectPosition = item.focus || "";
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

  // Gallery: category filter plus "Weitere Bilder anzeigen". Only the
  // first GALLERY_STEP matching photos are shown until the visitor asks
  // for more, so the page stays short and lazy images load on demand.
  const filters = $$(".filter-button");
  const cards = $$(".gallery-card");
  const galleryMore = $("#gallery-more");
  const GALLERY_STEP = 12;
  let galleryFilter = "all";
  let galleryLimit = GALLERY_STEP;

  const applyGallery = () => {
    let shown = 0;
    let matching = 0;
    cards.forEach((card) => {
      const matches = galleryFilter === "all" || card.dataset.category === galleryFilter;
      const wasOut = card.hidden || card.classList.contains("is-collapsed");
      card.hidden = !matches;
      if (matches) matching += 1;
      const collapsed = matches && shown >= galleryLimit;
      card.classList.toggle("is-collapsed", collapsed);
      if (matches && !collapsed) {
        shown += 1;
        // Cards that were hidden may have missed the scroll observer.
        if (wasOut) card.classList.add("is-visible");
      }
    });
    if (galleryMore) {
      const rest = matching - shown;
      galleryMore.hidden = rest <= 0;
      galleryMore.firstChild.textContent = "Weitere " + rest + " Bilder anzeigen ";
    }
  };

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      galleryFilter = button.dataset.filter;
      galleryLimit = GALLERY_STEP;
      filters.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      applyGallery();
    });
  });
  galleryMore?.addEventListener("click", () => {
    const firstNew = cards.find((card) => !card.hidden && card.classList.contains("is-collapsed"));
    galleryLimit += GALLERY_STEP;
    applyGallery();
    firstNew?.focus({ preventScroll: true });
  });
  applyGallery();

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
    // Larger version for the fullscreen view, if available.
    lightboxImage.src = card.dataset.full || image.currentSrc || image.src;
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
  $$(".history-photo").forEach((photo) =>
    photo.addEventListener("click", () => showLightbox(photo)));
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
  // ROHNER FUHRPARK / yellow sign cards
  // Photos come from the folders "WG 1" … "WG 25" (Wagennummer = slot).
  // Model and equipment were derived from the photos and the crane load
  // charts in those folders; please verify before going live.
  // Wagennummern 13 and 18–23 are currently not in the fleet (hidden).
  // Images: images/fuhrpark/<name>-800.webp and -1400.webp
  // ---------------------------------------------------------------
  const fleetCategories = {
    kran: { label: "Kranfahrzeug", code: "KR", action: "Kranarbeiten" },
    kipper: { label: "Kipper", code: "KI", action: "Schüttguttransporte" },
    silo: { label: "Silofahrzeug", code: "SI", action: "Silotransporte" },
    beton: { label: "Fahrmischer", code: "BE", action: "Betontransporte" },
    spezial: { label: "Spezialfahrzeug", code: "SP", action: "Spezialtransporte" }
  };
  const fleetData = {
    1: { focus: "50% 50%", type: "spezial", title: "Scania S", model: "Scania S", equipment: "Sattelzugmaschine", operation: "Sattel-, Holz- und Tiefladertransporte",
      description: "Unsere grüne Scania S Sattelzugmaschine – unterwegs mit Flachbett-, Holz- und Tieflader-Auflieger.",
      alt: "Grüne Rohner-Scania-S-Sattelzugmaschine",
      photos: ["fahrzeug-01-1", "fahrzeug-01-2", "fahrzeug-01-3", "fahrzeug-01-4", "fahrzeug-01-5", "fahrzeug-01-6", "fahrzeug-01-7"] },
    2: { focus: "50% 60%", cover: 2, type: "kran", title: "Scania mit HIAB eX 232", model: "Scania", equipment: "HIAB eX 232 HiPro Ladekran", operation: "Kranarbeiten, Holz- und Rohrtransporte",
      description: "Weisse Scania mit HIAB-Ladekran – im Einsatz für Holz- und Rohrtransporte, auch in den Bergen.",
      alt: "Weisse Rohner-Scania mit HIAB-Ladekran",
      photos: ["fahrzeug-02-1", "fahrzeug-02-2", "fahrzeug-02-3", "fahrzeug-02-4", "fahrzeug-02-5"] },
    3: { focus: "50% 55%", type: "kipper", title: "Scania R Sattelkipper", model: "Scania R", equipment: "Kippsattelauflieger", operation: "Schüttguttransporte",
      description: "Scania R mit Kippsattelauflieger für Kies, Aushub und Schüttgut.",
      alt: "Grüne Rohner-Scania-R mit Kippsattelauflieger",
      photos: ["fahrzeug-03-1", "fahrzeug-03-2", "fahrzeug-03-3"] },
    4: { focus: "50% 55%", type: "spezial", title: "Iveco Daily", model: "Iveco Daily", equipment: "Lieferwagen", operation: "Kleintransporte und Kurierfahrten",
      description: "Wendiger Lieferwagen für kleinere Transporte – auch in engen Altstadtgassen.",
      alt: "Weisser Iveco-Daily-Lieferwagen",
      photos: ["fahrzeug-04-1", "fahrzeug-04-2"] },
    5: { focus: "50% 55%", type: "kran", title: "Scania mit HIAB X-HiPro 302", model: "Scania", equipment: "HIAB X-HiPro 302 Ladekran", operation: "Kranarbeiten, Holz- und Rohrtransporte",
      description: "Weisse Scania mit HIAB X-HiPro 302 – für Kranarbeiten, Holz- und Rohrtransporte.",
      alt: "Weisse Rohner-Scania mit HIAB-X-HiPro-302-Ladekran",
      photos: ["fahrzeug-05-1", "fahrzeug-05-2", "fahrzeug-05-3"] },
    6: { focus: "50% 45%", cover: 1, type: "kipper", title: "Volvo FH Sattelkipper", model: "Volvo FH", equipment: "Kippsattelauflieger", operation: "Schüttguttransporte",
      description: "Volvo FH mit Kippsattelauflieger für Aushub, Kies und Recyclingmaterial.",
      alt: "Grüner Rohner-Volvo-FH mit Kippsattelauflieger",
      photos: ["fahrzeug-06-1", "fahrzeug-06-2"] },
    7: { focus: "50% 45%", type: "silo", title: "Silo-Kipper", model: "Wird ergänzt", equipment: "Kippsilo", operation: "Silotransporte",
      description: "Fahrzeug mit Kippsilo für lose Schüttgüter.",
      alt: "Grünes Rohner-Silofahrzeug mit Kippsilo",
      photos: ["fahrzeug-07-1", "fahrzeug-07-2"] },
    8: { focus: "50% 55%", type: "spezial", title: "Scania S Sattelzug", model: "Scania S", equipment: "Sattelzugmaschine, Winterdienst-Schneepflug", operation: "Kipper-, Tieflader- und Winterdienst-Einsätze",
      description: "Vielseitige Scania S Sattelzugmaschine – mit Kipper oder Tieflader und im Winter mit Schneepflug.",
      alt: "Grüne Rohner-Scania-S-Sattelzugmaschine",
      photos: ["fahrzeug-08-1", "fahrzeug-08-2", "fahrzeug-08-3", "fahrzeug-08-4", "fahrzeug-08-5", "fahrzeug-08-6", "fahrzeug-08-7"] },
    9: { focus: "50% 55%", cover: 6, type: "kipper", title: "Scania R 4-Achs-Kipper", model: "Scania R", equipment: "4-Achs-Kipper", operation: "Schüttgut- und Baustellentransporte",
      description: "Scania R 4-Achs-Kipper – kommt auch auf schmalen Wald- und Baustellenwegen ans Ziel.",
      alt: "Grüner Rohner-Scania-R-4-Achs-Kipper",
      photos: ["fahrzeug-09-1", "fahrzeug-09-2", "fahrzeug-09-3", "fahrzeug-09-4", "fahrzeug-09-5", "fahrzeug-09-6", "fahrzeug-09-7", "fahrzeug-09-8"] },
    10: { focus: "50% 60%", cover: 1, type: "beton", title: "Volvo Fahrmischer", model: "Volvo", equipment: "Betonmischer-Aufbau", operation: "Betontransporte",
      description: "Volvo-Fahrmischer für die zuverlässige Belieferung mit Frischbeton.",
      alt: "Grüner Rohner-Volvo-Fahrmischer",
      photos: ["fahrzeug-10-1", "fahrzeug-10-2"] },
    11: { focus: "50% 60%", cover: 1, type: "kran", title: "Volvo FH 540", model: "Volvo FH 540", equipment: "Fassi F545RA Ladekran", operation: "Kranarbeiten",
      description: "Unser Volvo FH 540 mit Fassi-F545RA-Kran – für präzise Hebearbeiten an Fassaden, Neubauten und Baustellen.",
      alt: "Grüner Rohner-Volvo-FH-540 mit Fassi-Ladekran",
      photos: ["fahrzeug-11-1", "fahrzeug-11-2", "fahrzeug-11-3", "fahrzeug-11-4", "fahrzeug-11-5", "fahrzeug-11-6", "fahrzeug-11-7", "fahrzeug-11-8", "fahrzeug-11-9", "fahrzeug-11-10", "fahrzeug-11-11"] },
    12: { focus: "50% 50%", type: "kipper", title: "Scania R 4-Achs-Kipper", model: "Scania R", equipment: "4-Achs-Kipper", operation: "Schüttgut- und Baustellentransporte",
      description: "Scania R 4-Achs-Kipper für Aushub, Kies und Baustellenlogistik.",
      alt: "Grüner Rohner-Scania-R-4-Achs-Kipper",
      photos: ["fahrzeug-12-1", "fahrzeug-12-2"] },
    14: { focus: "50% 55%", type: "kipper", title: "Volvo FH Sattelkipper", model: "Volvo FH", equipment: "Alu-Kippsattelauflieger", operation: "Schüttguttransporte",
      description: "Volvo FH mit grossvolumigem Alu-Kippsattelauflieger.",
      alt: "Grüner Rohner-Volvo-FH mit Alu-Kippsattelauflieger",
      photos: ["fahrzeug-14-1", "fahrzeug-14-2"] },
    15: { focus: "50% 55%", type: "spezial", title: "Scania 4-Achser", model: "Scania", equipment: "Wird ergänzt", operation: "Wird ergänzt",
      description: "Vierachsiges Scania-Fahrgestell. Aufbau und Einsatzbereich werden noch ergänzt.",
      alt: "Grünes Rohner-Scania-4-Achs-Fahrgestell",
      photos: ["fahrzeug-15-1"] },
    16: { focus: "50% 45%", type: "beton", title: "Volvo FH", model: "Volvo FH", equipment: "Wird ergänzt", operation: "Betontransporte",
      description: "Volvo FH im Einsatz rund um Beton. Genaue Angaben folgen.",
      alt: "Grüner Rohner-Volvo-FH auf einem Betonwerkgelände",
      photos: ["fahrzeug-16-1"] },
    17: { focus: "50% 60%", type: "kipper", title: "Volvo FH 4-Achs-Kipper", model: "Volvo FH", equipment: "4-Achs-Kipper", operation: "Schüttgut- und Baustellentransporte",
      description: "Dunkelblauer Volvo FH mit rotem Kipperaufbau – beim Beladen direkt ab Bagger.",
      alt: "Dunkelblauer Volvo-FH-Kipper mit rotem Aufbau",
      photos: ["fahrzeug-17-1"] },
    24: { focus: "50% 42%", type: "kran", title: "Scania mit HIAB X-HiDuo 228", model: "Scania", equipment: "HIAB X-HiDuo 228 Ladekran", operation: "Kranarbeiten, Holz- und Rohrtransporte",
      description: "Weisse Scania mit HIAB X-HiDuo 228 – unterwegs bis ins Bündnerland.",
      alt: "Weisse Rohner-Scania mit HIAB-Ladekran",
      photos: ["fahrzeug-24-1"] },
    25: { focus: "50% 55%", type: "kran", title: "Scania S mit HIAB X-HiDuo 228", model: "Scania S", equipment: "HIAB X-HiDuo 228 Ladekran", operation: "Kranarbeiten, Holz- und Rohrtransporte",
      description: "Weisse Scania S mit HIAB X-HiDuo 228 – für Holz, Rohre und Kranarbeiten.",
      alt: "Weisse Rohner-Scania-S mit HIAB-Ladekran",
      photos: ["fahrzeug-25-1", "fahrzeug-25-2", "fahrzeug-25-3", "fahrzeug-25-4", "fahrzeug-25-5"] }
  };
  const fleetImage = (name, size) => "images/fuhrpark/" + name + "-" + size + ".webp";

  // Only vehicles that are currently in the fleet are shown. The number on
  // the sign is the Wagennummer (folder "WG N"), so gaps are intentional.
  const fleetVehicles = Object.keys(fleetData)
    .map(Number)
    .sort((a, b) => a - b)
    .map((number) => ({ number, ...fleetData[number] }));
  const fleetTotal = String(fleetVehicles.length).padStart(2, "0");

  const fleetGrid = $("#vehicle-grid");
  const fleetOverview = $("#fleet-overview");
  const fleetFilterButtons = $$(".fleet-filter");
  const fleetVisibleCount = $("#fleet-visible-count");
  const vehicleDetail = $("#vehicle-detail-panel");
  const vehicleDetailImage = $("#vehicle-dialog-image");
  let activeFleetFilter = "alle";
  let activeVehicleNumber = 1;
  let vehicleTrigger = null;

  const visibleVehicles = () =>
    fleetVehicles.filter((vehicle) =>
      activeFleetFilter === "alle" || vehicle.type === activeFleetFilter);

  const renderFleetGrid = () => {
    if (!fleetGrid) return;
    const fragment = document.createDocumentFragment();
    fleetVehicles.forEach((vehicle) => {
      if (activeFleetFilter !== "alle" && vehicle.type !== activeFleetFilter) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "vehicle-card";
      button.dataset.vehicleNumber = String(vehicle.number);
      const category = fleetCategories[vehicle.type];
      button.setAttribute("aria-label",
        vehicle.title + ", " + category.label + " – Fahrzeugdetails öffnen");
      button.innerHTML =
        '<span class="vehicle-diamond" aria-hidden="true">' +
          '<span class="vehicle-diamond-inner">' +
            '<img class="vehicle-diamond-photo" alt="" loading="lazy" decoding="async">' +
            '<span class="vehicle-diamond-photo-shade"></span>' +
            '<span class="vehicle-diamond-footer">' +
              '<span class="vehicle-diamond-logo">rohner</span>' +
              '<span class="vehicle-diamond-number"></span>' +
            '</span>' +
          '</span>' +
        '</span>' +
        '<span class="vehicle-hover-preview" aria-hidden="true"><span class="vehicle-hover-photo"><img alt="" decoding="async"></span><span class="vehicle-hover-footer"><span class="vehicle-diamond-logo">rohner</span><span class="vehicle-diamond-number"></span></span></span>' +
        '<span class="vehicle-card-title"></span>' +
        '<span class="vehicle-card-subtitle"></span>';
      const image = $(".vehicle-diamond-photo", button);
      image.onerror = () => { image.hidden = true; };
      // "cover" picks the photo for the sign (index into photos), "focus"
      // keeps the vehicle inside the cropped sign. On hover the same photo
      // appears uncropped in a larger preview above the sign.
      const preview = $(".vehicle-hover-preview img", button);
      if (vehicle.photos.length) {
        const src = fleetImage(vehicle.photos[vehicle.cover || 0], 800);
        image.src = src;
        image.style.objectPosition = vehicle.focus || "50% 50%";
        preview.src = src;
      } else {
        image.hidden = true;
        $(".vehicle-hover-preview", button).remove();
      }
      $$(".vehicle-diamond-number", button).forEach((el) => {
        el.textContent = String(vehicle.number).padStart(2, "0");
      });
      $(".vehicle-card-title", button).textContent = vehicle.title;
      $(".vehicle-card-subtitle", button).textContent = category.label.toUpperCase();
      fragment.appendChild(button);
    });
    fleetGrid.replaceChildren(fragment);
    if (fleetVisibleCount) {
      fleetVisibleCount.textContent =
        String(visibleVehicles().length).padStart(2, "0") + " / " + fleetTotal;
    }
  };

  // Hover preview: the photo grows out of the sign (FLIP animation).
  // It starts exactly on the cropped photo and the yellow "rohner" bar of
  // the sign and expands to the full, uncropped photo with the bar below;
  // leaving the card reverses it.
  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  const previewState = new WeakMap();

  const openPreview = (card) => {
    const preview = $(".vehicle-hover-preview", card);
    const img = preview && $("img", preview);
    const photoBox = preview && $(".vehicle-hover-photo", preview);
    const footer = preview && $(".vehicle-hover-footer", preview);
    const photo = $(".vehicle-diamond-photo", card);
    const frame = card.closest(".fleet-catalog");
    if (!img || !img.naturalWidth || !photo || !frame) return;
    const state = previewState.get(preview) || {};

    const c = card.getBoundingClientRect();
    const p = photo.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    const ratio = img.naturalWidth / img.naturalHeight;
    const max = Math.min(380, f.width - 24, innerHeight * 0.55);
    const w = ratio >= 1 ? max : max * ratio;
    const h = ratio >= 1 ? max / ratio : max;
    const scale = p.width / w;
    // The bar keeps the sign's proportions: at the start it is as high as
    // the sign's bar, at the end it is scaled up together with the photo.
    const footerH = Math.max(26, Math.round(30 / scale));
    const totalH = h + footerH;
    const cx = p.left + p.width / 2 - c.left;
    const cy = p.top + (p.height + footerH * scale) / 2 - c.top;
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    const left = clamp(cx - w / 2, f.left + 12 - c.left, f.right - 12 - w - c.left);
    const top = clamp(cy - totalH / 2, f.top + 12 - c.top, f.bottom - 12 - totalH - c.top);
    Object.assign(preview.style, { left: left + "px", top: top + "px", width: w + "px" });
    Object.assign(img.style, { width: w + "px", height: h + "px" });
    footer.style.height = footerH + "px";
    preview.style.setProperty("--footer-font", Math.round(footerH * 0.55) + "px");

    // Start frame: same position, size and crop as the photo in the sign.
    const visibleH = Math.min(h, p.height / scale);
    const focusY = parseFloat((photo.style.objectPosition || "50% 50%").split(" ")[1]) / 100 || 0.5;
    const cutTop = (h - visibleH) * focusY;
    const startX = p.left - c.left - left;
    const startY = p.top - c.top - top;
    const timing = {
      duration: reducedMotion.matches ? 1 : 440,
      easing: "cubic-bezier(.2,.8,.2,1)",
      fill: "both"
    };
    state.animations?.forEach((animation) => animation.cancel());
    preview.classList.add("is-open");
    state.animations = [
      preview.animate([
        { transform: "translate(" + startX + "px," + startY + "px) scale(" + scale + ")",
          boxShadow: "0 0 0 0 rgba(255,213,60,0), 0 0 0 rgba(0,0,0,0)" },
        { transform: "translate(0,0) scale(1)",
          boxShadow: "0 0 0 3px #ffd53c, 0 28px 70px rgba(0,0,0,.55)" }
      ], timing),
      photoBox.animate([{ height: visibleH + "px" }, { height: h + "px" }], timing),
      img.animate([
        { transform: "translateY(" + -cutTop + "px)" },
        { transform: "translateY(0)" }
      ], timing)
    ];
    previewState.set(preview, state);
  };

  const closePreview = (card) => {
    const preview = $(".vehicle-hover-preview", card);
    const state = preview && previewState.get(preview);
    if (!state?.animations) return;
    const animations = state.animations;
    animations.forEach((animation) => {
      animation.playbackRate = 1.35;
      animation.reverse();
    });
    animations[0].finished.then(() => {
      if (state.animations === animations && animations[0].playbackRate < 0) {
        preview.classList.remove("is-open");
        animations.forEach((animation) => animation.cancel());
        state.animations = null;
      }
    }).catch(() => {});
  };

  const fillVehicleDetail = (vehicle) => {
    if (!vehicleDetail || !vehicle) return;
    activeVehicleNumber = vehicle.number;
    const category = fleetCategories[vehicle.type];
    $("#vehicle-dialog-counter").textContent =
      String(fleetVehicles.indexOf(vehicle) + 1).padStart(2, "0") + " / " + fleetTotal;
    $("#vehicle-dialog-type").textContent = category.label.toUpperCase();
    $("#vehicle-dialog-title").textContent = vehicle.title;
    $("#vehicle-dialog-description").textContent = vehicle.description;
    $("#vehicle-dialog-model").textContent = vehicle.model;
    $("#vehicle-dialog-equipment").textContent = vehicle.equipment;
    $("#vehicle-dialog-operation").textContent = vehicle.operation;

    const photoArea = $(".vehicle-dialog-image-area", vehicleDetail);
    const thumbs = $("#vehicle-dialog-thumbs");
    vehicleDetailImage.onload = () => {
      vehicleDetailImage.style.opacity = "1";
      photoArea?.classList.remove("image-unavailable");
    };
    vehicleDetailImage.onerror = () => {
      vehicleDetailImage.style.opacity = "0";
      photoArea?.classList.add("image-unavailable");
    };

    const showPhoto = (index) => {
      const name = vehicle.photos[index];
      vehicleDetailImage.alt = vehicle.alt +
        (vehicle.photos.length > 1 ? " – Foto " + (index + 1) + " von " + vehicle.photos.length : "");
      vehicleDetailImage.src = fleetImage(name, 1400);
      $$(".vehicle-dialog-thumb", thumbs).forEach((thumb, i) =>
        thumb.setAttribute("aria-current", String(i === index)));
    };

    thumbs?.replaceChildren();
    if (!vehicle.photos.length) {
      vehicleDetailImage.removeAttribute("src");
      vehicleDetailImage.alt = "";
      vehicleDetailImage.style.opacity = "0";
      photoArea?.classList.add("image-unavailable");
      return;
    }
    if (thumbs && vehicle.photos.length > 1) {
      vehicle.photos.forEach((name, i) => {
        const thumb = document.createElement("button");
        thumb.type = "button";
        thumb.className = "vehicle-dialog-thumb";
        thumb.setAttribute("aria-label", "Foto " + (i + 1) + " von " + vehicle.photos.length + " anzeigen");
        const img = document.createElement("img");
        img.src = fleetImage(name, 800);
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        thumb.appendChild(img);
        thumb.addEventListener("click", () => showPhoto(i));
        thumbs.appendChild(thumb);
      });
    }
    vehicleDetailImage.style.opacity = "1";
    photoArea?.classList.remove("image-unavailable");
    showPhoto(vehicle.cover || 0);
  };

  // Scroll to the local fleet subview, never to the top of the homepage.
  const scrollInsideFleet = (element, above = 100) => {
    if (!element) return;
    const absoluteTop = window.scrollY + element.getBoundingClientRect().top;
    window.scrollTo({ top: Math.max(0, absoluteTop - above), behavior: "instant" });
  };

  const openVehicleDetail = (number, trigger = null) => {
    const vehicle = fleetVehicles.find((item) => item.number === number);
    if (!fleetOverview || !vehicleDetail || !vehicle) return;
    if (trigger) vehicleTrigger = trigger;
    fillVehicleDetail(vehicle);
    fleetOverview.hidden = true;
    vehicleDetail.hidden = false;
    // The same position in the Fuhrpark displays a completely separate
    // content view; changing focus without scrolling prevents browser jumps.
    scrollInsideFleet(vehicleDetail, 100);
    vehicleDetail.focus({ preventScroll: true });
  };

  const closeVehicleDetail = ({ restorePosition = true } = {}) => {
    if (!fleetOverview || !vehicleDetail || vehicleDetail.hidden) return;
    vehicleDetail.hidden = true;
    fleetOverview.hidden = false;
    if (restorePosition) {
      const returnCard = vehicleTrigger?.isConnected
        ? vehicleTrigger
        : fleetGrid.querySelector('[data-vehicle-number="' + activeVehicleNumber + '"]');
      // Bring the previously selected row back into view.
      scrollInsideFleet(returnCard || fleetGrid, returnCard ? Math.min(210, innerHeight * .27) : 100);
      if (returnCard) returnCard.focus({ preventScroll: true });
    }
    vehicleTrigger = null;
  };

  const navigateVehicle = (direction) => {
    const list = visibleVehicles();
    if (!list.length) return;
    const currentIndex = list.findIndex((vehicle) => vehicle.number === activeVehicleNumber);
    const nextIndex = ((currentIndex < 0 ? 0 : currentIndex) + direction + list.length) % list.length;
    fillVehicleDetail(list[nextIndex]);
  };

  if (fleetGrid && fleetOverview && vehicleDetail) {
    renderFleetGrid();

    let hoverTimer = null;
    fleetGrid.addEventListener("pointerover", (event) => {
      if (!canHover.matches || event.pointerType !== "mouse") return;
      const card = event.target.closest(".vehicle-card");
      if (!card || card.contains(event.relatedTarget)) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => openPreview(card), 90);
    });
    fleetGrid.addEventListener("pointerout", (event) => {
      const card = event.target.closest(".vehicle-card");
      if (!card || card.contains(event.relatedTarget)) return;
      clearTimeout(hoverTimer);
      closePreview(card);
    });

    fleetGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".vehicle-card");
      if (!button) return;
      clearTimeout(hoverTimer);
      $$(".vehicle-hover-preview.is-open", fleetGrid).forEach((preview) => {
        preview.getAnimations().forEach((animation) => animation.cancel());
        preview.classList.remove("is-open");
      });
      openVehicleDetail(Number(button.dataset.vehicleNumber), button);
    });

    fleetFilterButtons.forEach((filterButton) => {
      filterButton.addEventListener("click", () => {
        activeFleetFilter = filterButton.dataset.vehicleFilter;
        fleetFilterButtons.forEach((item) => {
          const active = item === filterButton;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderFleetGrid();
      });
    });

    vehicleDetail.addEventListener("click", (event) => {
      const target = event.target;
      if (target.closest(".vehicle-dialog-close")) closeVehicleDetail();
      else if (target.closest(".vehicle-dialog-prev")) navigateVehicle(-1);
      else if (target.closest(".vehicle-dialog-next")) navigateVehicle(1);
    });
    vehicleDetail.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeVehicleDetail();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateVehicle(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateVehicle(1);
      }
    });
    // When entering the contact section via the CTA, reset the fleet
    // view but leave native anchor scrolling in charge of navigation.
    $(".vehicle-dialog-cta", vehicleDetail)?.addEventListener("click", () =>
      closeVehicleDetail({ restorePosition: false }));
  }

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