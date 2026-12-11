/* ROHNER AG TRANSPORTE – Bedienung und Bewegung der Webseite.
   Menü · Filmreise · Leistungen · Galerie · Fahrzeugübersicht · Kontaktformular.
   Alle Animationen respektieren die Einstellung „Bewegung reduzieren“. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("#site-header");
  const menuButton = $("#menu-button");
  const mobileMenu = $("#mobile-menu");
  // Only top-level sections drive the menu highlight. (The hidden vehicle
  // detail panel inside the fleet is a nested <section> and must not count.)
  const sections = $$("main > section[id]");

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
  matchMedia("(min-width: 1241px)").addEventListener("change", (event) => {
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
      // Jump instantly (smooth scrolling would play the whole film strip).
      // The CSS scroll-padding keeps the target clear of the fixed header.
      document.getElementById("intro")?.scrollIntoView({ behavior: "instant", block: "start" });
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
  // ROHNER FUHRPARK / 25 yellow diamond cards
  // One known Volvo; other entries are explicit DEMO placeholders.
  // Later, replace this array with verified vehicles and original photos.
  // ---------------------------------------------------------------
  const fleetPhoto = {
    kran: "https://images.unsplash.com/photo-1609867271967-a82f85c48531?auto=format&fit=crop&w=1200&q=82",
    kipper: "https://images.unsplash.com/photo-1751054631354-a42bd7609d75?auto=format&fit=crop&w=1200&q=82",
    silo: "https://images.unsplash.com/photo-1670509295484-df0c2512fec4?auto=format&fit=crop&w=1200&q=82",
    beton: "https://images.unsplash.com/photo-1751221703362-4cc62ecb2f8f?auto=format&fit=crop&w=1200&q=82",
    spezial: "https://images.unsplash.com/photo-1763349148643-9b21e1cefe50?auto=format&fit=crop&w=1200&q=82"
  };
  const fleetCategories = {
    kran: { label: "Kranfahrzeug", code: "KR", action: "Krantransporte" },
    kipper: { label: "Kipper", code: "KI", action: "Schüttguttransporte" },
    silo: { label: "Silofahrzeug", code: "SI", action: "Silotransporte" },
    beton: { label: "Fahrmischer", code: "BE", action: "Betontransporte" },
    spezial: { label: "Spezialfahrzeug", code: "SP", action: "Spezialtransporte" }
  };

  // Example grouping for the design preview, NOT an inventory or a
  // statement about the actual number of vehicles per category.
  const demoCategory = (number) => {
    if (number <= 6) return "kran";
    if (number <= 13) return "kipper";
    if (number <= 16) return "silo";
    if (number <= 21) return "beton";
    return "spezial";
  };
  const fleetVehicles = Array.from({ length: 25 }, (_, i) => {
    const number = i + 1;
    const type = demoCategory(number);
    const knownVolvo = number === 1;
    return {
      number,
      type,
      title: knownVolvo ? "Volvo FH 540" : "Fahrzeug " + String(number).padStart(2, "0"),
      model: knownVolvo ? "Volvo FH 540" : "Noch nicht hinterlegt",
      equipment: knownVolvo ? "Fassi F545" : "Noch nicht hinterlegt",
      operation: knownVolvo ? "Krantransporte" : "Wird später zugeordnet",
      description: knownVolvo
        ? "Unser Volvo mit Fassi-Kran. Ein ausführliches Fahrzeugporträt und technische Daten ergänzen wir mit Originalfotos."
        : "Dieser Platz dient aktuell als Beispiel für die künftige Fahrzeugübersicht. Modell, Ausstattung und Einsatzfotos werden später eingetragen.",
      image: fleetPhoto[type],
      verified: knownVolvo
    };
  });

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
        '<span class="vehicle-card-title"></span>' +
        '<span class="vehicle-card-subtitle"></span>';
      const image = $(".vehicle-diamond-photo", button);
      image.onerror = () => { image.hidden = true; };
      image.src = vehicle.image;
      $(".vehicle-diamond-number", button).textContent =
        String(vehicle.number).padStart(2, "0");
      $(".vehicle-card-title", button).textContent = vehicle.title;
      $(".vehicle-card-subtitle", button).textContent = category.label.toUpperCase();
      fragment.appendChild(button);
    });
    fleetGrid.replaceChildren(fragment);
    if (fleetVisibleCount) {
      fleetVisibleCount.textContent =
        String(visibleVehicles().length).padStart(2, "0") + " / 25";
    }
  };

  const fillVehicleDetail = (vehicle) => {
    if (!vehicleDetail || !vehicle) return;
    activeVehicleNumber = vehicle.number;
    const category = fleetCategories[vehicle.type];
    $("#vehicle-dialog-counter").textContent =
      String(vehicle.number).padStart(2, "0") + " / 25";
    $("#vehicle-dialog-type").textContent = category.label.toUpperCase();
    $("#vehicle-dialog-title").textContent = vehicle.title;
    $("#vehicle-dialog-description").textContent = vehicle.description;
    $("#vehicle-dialog-model").textContent = vehicle.model;
    $("#vehicle-dialog-equipment").textContent = vehicle.equipment;
    $("#vehicle-dialog-operation").textContent = vehicle.operation;

    const photoArea = $(".vehicle-dialog-image-area", vehicleDetail);
    vehicleDetailImage.alt = "Beispielbild für " + category.label +
      " – kein Originalfoto der Rohner AG";
    vehicleDetailImage.onload = () => {
      vehicleDetailImage.style.opacity = "1";
      photoArea?.classList.remove("image-unavailable");
    };
    vehicleDetailImage.onerror = () => {
      vehicleDetailImage.style.opacity = "0";
      photoArea?.classList.add("image-unavailable");
    };
    vehicleDetailImage.style.opacity = "1";
    photoArea?.classList.remove("image-unavailable");
    vehicleDetailImage.src = vehicle.image;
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

    fleetGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".vehicle-card");
      if (!button) return;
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