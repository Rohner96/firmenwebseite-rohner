/* ROHNER AG – Cinematic × The Journey (Version 1.0).
   No 3D. All motion and interactive elements respect reduced-motion settings. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const header = $("#site-header");
  const menuButton = $("#menu-button");
  const mobileMenu = $("#mobile-menu");
  const scrollFill = $("#journey-progress-fill");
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

  // Scroll progress plus active navigation links.
  const navAnchors = $$('.desktop-nav a[href^="#"]');
  let ticking = false;
  const routePath = $("#route-draw");
  const intro = $("#intro");
  let routeLength = 0;
  if (routePath) {
    routeLength = routePath.getTotalLength();
    routePath.style.strokeDasharray = String(routeLength);
    routePath.style.strokeDashoffset = String(routeLength);
  }
  const updateScroll = () => {
    ticking = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const fraction = Math.min(1, Math.max(0, scrollY / max));
    header.classList.toggle("is-scrolled", scrollY > 30);
    if (scrollFill) scrollFill.style.height = (fraction * 100).toFixed(1) + "%";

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
    if (routePath && intro) {
      const rect = intro.getBoundingClientRect();
      const travel = (innerHeight * 0.72 - rect.top) / Math.max(1, rect.height);
      const portion = Math.min(1, Math.max(0, travel * 1.65));
      routePath.style.strokeDashoffset = String(routeLength * (1 - portion));
    }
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
})();