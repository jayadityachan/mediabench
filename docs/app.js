(() => {
  "use strict";

  // =========================================================================
  // CONFIGURATION — Update these two values when ready
  // =========================================================================
  const RELEASE_URL =
    "https://github.com/jayadityachan/mediabench/releases/download/v1.2.0-beta/MediaBench_1.2.0_x64-setup.exe";

  // Drop your real screenshot at docs/assets/app-preview.png,
  // then flip USE_APP_PREVIEW_IMAGE to true.
  const USE_APP_PREVIEW_IMAGE = false;
  const APP_PREVIEW_SRC = "assets/app-preview.png";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // -------------------------------------------------------------------------
  // 1. Wire all "Download for Windows" CTAs from one constant
  // -------------------------------------------------------------------------
  const isPlaceholderUrl =
    !RELEASE_URL ||
    RELEASE_URL.includes("PASTE YOUR NEW") ||
    RELEASE_URL.startsWith("[");

  const downloadLinks = document.querySelectorAll("[data-download-cta]");
  const placeholderNote = document.getElementById("release-placeholder-note");

  downloadLinks.forEach((link) => {
    if (!isPlaceholderUrl) {
      link.setAttribute("href", RELEASE_URL);
      link.setAttribute("rel", "noopener noreferrer");
    } else {
      link.setAttribute("href", "#download-cta");
      link.setAttribute("data-release-placeholder", "true");
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const section = document.getElementById("download-cta");
        if (placeholderNote) {
          placeholderNote.hidden = false;
        }
        if (section) {
          section.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "center",
          });
        }
      });
    }
  });

  // -------------------------------------------------------------------------
  // 2. Optional drop-in screenshot swap (avoids 404 errors before file exists)
  // -------------------------------------------------------------------------
  if (USE_APP_PREVIEW_IMAGE) {
    const mediaSlot = document.getElementById("app-frame-media");
    const previewImg = document.getElementById("app-preview-img");
    const mockApp = document.getElementById("mock-app");

    if (mediaSlot && previewImg && mockApp) {
      previewImg.src = APP_PREVIEW_SRC;
      mediaSlot.hidden = false;
      mockApp.hidden = true;
    }
  }

  // -------------------------------------------------------------------------
  // 3. Rolling-Text Hover Buttons (.btn-roll)
  //    Each character smoothly rolls upward into a duplicate layer,
  //    staggered by 18ms per letter (pure GPU transform).
  // -------------------------------------------------------------------------
  function initRollingButtons() {
    const targets = document.querySelectorAll("[data-roll]");
    targets.forEach((el) => {
      if (el.dataset.rollInit === "true") return;
      const rawText = el.textContent || "";
      if (!rawText.trim()) return;

      el.dataset.rollInit = "true";
      el.setAttribute("aria-hidden", "true");

      const fragment = document.createDocumentFragment();
      Array.from(rawText).forEach((char, idx) => {
        const outer = document.createElement("span");
        outer.className = "roll-char";

        const inner = document.createElement("span");
        inner.className = "roll-char__inner";
        inner.style.setProperty("--i", String(idx));

        const glyph = char === " " ? "\u00A0" : char;

        const top = document.createElement("span");
        top.textContent = glyph;

        const bottom = document.createElement("span");
        bottom.textContent = glyph;

        inner.appendChild(top);
        inner.appendChild(bottom);
        outer.appendChild(inner);
        fragment.appendChild(outer);
      });

      el.textContent = "";
      el.appendChild(fragment);
    });
  }

  initRollingButtons();

  // -------------------------------------------------------------------------
  // 4. Mobile Navigation Drawer
  // -------------------------------------------------------------------------
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function closeMobileMenu() {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMobileMenu();
    });
  }

  // -------------------------------------------------------------------------
  // 5. Scroll Reveal (IntersectionObserver)
  // -------------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // -------------------------------------------------------------------------
  // 6. Floating Hero App Showcase 3D Tilt (mouse-reactive, rAF smoothed)
  // -------------------------------------------------------------------------
  const tiltWrapper = document.getElementById("hero-tilt");
  const appFrame = document.getElementById("app-frame");
  const canHoverFine = window.matchMedia("(pointer: fine)").matches;

  if (tiltWrapper && appFrame && canHoverFine && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;
    const maxTilt = 4.2;

    const animateTilt = () => {
      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;

      appFrame.style.setProperty("--rx", `${currentX.toFixed(3)}deg`);
      appFrame.style.setProperty("--ry", `${currentY.toFixed(3)}deg`);

      if (
        Math.abs(targetX - currentX) > 0.01 ||
        Math.abs(targetY - currentY) > 0.01
      ) {
        rafId = window.requestAnimationFrame(animateTilt);
      } else {
        rafId = null;
      }
    };

    const scheduleTilt = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animateTilt);
      }
    };

    tiltWrapper.addEventListener("pointermove", (event) => {
      const rect = tiltWrapper.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      targetY = (px - 0.5) * 2 * maxTilt;
      targetX = (0.5 - py) * 2 * maxTilt;

      appFrame.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
      appFrame.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);

      scheduleTilt();
    });

    tiltWrapper.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      scheduleTilt();
    });
  }

  // -------------------------------------------------------------------------
  // 7. Interactive Placeholder Workbench Rail (Hero Preview)
  // -------------------------------------------------------------------------
  const mockCopy = {
    home: {
      title: "Smart Drop Zone",
      sub: "AUTO-ROUTES BY EXTENSION",
      drop: "Drop files anywhere to start",
    },
    pdf: {
      title: "PDF Studio",
      sub: "COMPRESS · SIGN · OCR · REDACT",
      drop: "Drop PDFs or images to merge & shrink",
    },
    video: {
      title: "Video Studio",
      sub: "TRIM · GPU H.264 · TARGET MB · GIF",
      drop: "Drop .mp4, .mkv, or .mov clips to process",
    },
    audio: {
      title: "Audio Studio",
      sub: "WAVEFORM · LOUDNORM · SILENCE TRIM",
      drop: "Drop .mp3, .wav, .m4a, or .flac tracks",
    },
    image: {
      title: "Image Studio",
      sub: "HEIC · WEBP · AVIF · MARKUP · EXIF",
      drop: "Drop single shots or whole folders to batch",
    },
  };

  const mockTitle = document.getElementById("mock-title");
  const mockSub = document.getElementById("mock-sub");
  const mockDropTitle = document.getElementById("mock-drop-title");
  const mockRailButtons = document.querySelectorAll("[data-mock-tab]");
  const mockJumpCards = document.querySelectorAll("[data-mock-jump]");

  function setMockTab(key) {
    const data = mockCopy[key] || mockCopy.home;
    if (mockTitle) mockTitle.textContent = data.title;
    if (mockSub) mockSub.textContent = data.sub;
    if (mockDropTitle) mockDropTitle.textContent = data.drop;
    mockRailButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mockTab === key);
    });
  }

  mockRailButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setMockTab(btn.dataset.mockTab || "home");
    });
  });

  // -------------------------------------------------------------------------
  // 8. Interactive 4-Studio Switcher (Segmented Tabs + Sliding Indicator)
  // -------------------------------------------------------------------------
  const switcher = document.getElementById("studio-switcher");
  const indicator = document.getElementById("switcher-indicator");
  const tabs = Array.from(document.querySelectorAll(".studio-tab"));
  const panels = Array.from(document.querySelectorAll(".studio-panel"));

  function positionIndicator(activeTab) {
    if (!indicator || !switcher || !activeTab) return;
    const width = activeTab.offsetWidth;
    const left = activeTab.offsetLeft;
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translate3d(${left}px, 0, 0)`;
  }

  function activateStudio(studioId, moveFocus = false) {
    const targetTab = tabs.find((t) => t.dataset.studio === studioId);
    if (!targetTab) return;

    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const match = panel.id === `panel-${studioId}`;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });

    positionIndicator(targetTab);
    if (moveFocus) targetTab.focus();
  }

  if (tabs.length > 0) {
    // Initialize pill position after fonts/layout settle
    const initialTab =
      tabs.find((t) => t.classList.contains("is-active")) || tabs[0];
    positionIndicator(initialTab);
    tabs.forEach((tab, idx) => {
      tab.tabIndex = tab === initialTab ? 0 : -1;

      tab.addEventListener("click", () => {
        if (tab.dataset.studio) activateStudio(tab.dataset.studio);
      });

      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (idx + 1) % tabs.length;
        if (event.key === "ArrowLeft")
          nextIndex = (idx - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          const nextStudio = tabs[nextIndex].dataset.studio;
          if (nextStudio) activateStudio(nextStudio, true);
        }
      });
    });

    window.addEventListener("resize", () => {
      const active = tabs.find((t) => t.classList.contains("is-active"));
      positionIndicator(active);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const active = tabs.find((t) => t.classList.contains("is-active"));
        positionIndicator(active);
      });
    }
  }

  // Clicking studio preview cards in hero jumps & activates that studio
  mockJumpCards.forEach((card) => {
    card.addEventListener("click", () => {
      const studio = card.dataset.mockJump;
      if (!studio) return;
      setMockTab(studio);
      activateStudio(studio);
    });
  });

  // -------------------------------------------------------------------------
  // 9. Cursor-Following Border Glow on Bento Cards
  // -------------------------------------------------------------------------
  if (canHoverFine) {
    document.querySelectorAll(".glow-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mx", `${x.toFixed(1)}px`);
        card.style.setProperty("--my", `${y.toFixed(1)}px`);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 10. Smooth FAQ Accordion
  // -------------------------------------------------------------------------
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      faqItems.forEach((other) => {
        const otherTrigger = other.querySelector(".faq-trigger");
        if (other !== item && other.classList.contains("is-open")) {
          other.classList.remove("is-open");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
        }
      });

      item.classList.toggle("is-open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  // -------------------------------------------------------------------------
  // 11. Easter Egg: Tiny Sleeping Low-Poly Cat in Footer
  // -------------------------------------------------------------------------
  const catEgg = document.getElementById("cat-egg");
  const catBtn = document.getElementById("cat-btn");
  const catTooltip = document.getElementById("cat-tooltip");

  if (catEgg && catBtn && catTooltip) {
    const catMessages = [
      "purr... zero telemetry detected",
      "mrrp! 100% offline, 100% cozy",
      "meow. try dropping a PDF!",
      "purr... Rust keeps my bed warm",
      "blink! no cloud uploads here",
    ];
    let msgIndex = 0;
    let sleepTimer = null;

    catBtn.addEventListener("click", () => {
      const willWake = !catEgg.classList.contains("is-awake");
      if (sleepTimer) {
        window.clearTimeout(sleepTimer);
        sleepTimer = null;
      }

      if (willWake) {
        catEgg.classList.add("is-awake");
        catBtn.setAttribute("aria-pressed", "true");
        catTooltip.textContent = catMessages[msgIndex % catMessages.length];
        msgIndex += 1;

        sleepTimer = window.setTimeout(() => {
          catEgg.classList.remove("is-awake");
          catBtn.setAttribute("aria-pressed", "false");
          catTooltip.textContent = "zZz...";
        }, 4200);
      } else {
        catEgg.classList.remove("is-awake");
        catBtn.setAttribute("aria-pressed", "false");
        catTooltip.textContent = "zZz...";
      }
    });
  }
})();
